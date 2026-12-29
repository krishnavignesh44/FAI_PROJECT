/**
 * MODULE III – INFORMED SEARCH
 * A* Search Algorithm: f(n) = g(n) + h(n)
 * Uses a domain-specific heuristic combining Manhattan distance from preferred
 * building, capacity fit, required facilities match, and availability penalty.
 */

function runAStarSearch({
  resources,
  buildings = [],
  preferredBuilding = 'Engineering Block',
  targetCategory = 'Any',
  participants = 30,
  requiredFacilities = [],
  onlyAvailable = true,
}) {
  const prefBld =
    buildings.find((b) => b.name.toLowerCase() === (preferredBuilding || '').toLowerCase()) ||
    buildings[0] || { name: 'Engineering Block', latitude: 0, longitude: 0 };

  const reqFacs = Array.isArray(requiredFacilities)
    ? requiredFacilities.filter(Boolean)
    : [];

  // Open list of resource candidate nodes from START
  const exploredNodes = [];
  const candidates = [];

  for (const r of resources) {
    const bLat = r.building_lat ?? 0;
    const bLng = r.building_lng ?? 0;

    // g(n): actual traversal/travel cost (building Manhattan distance + floor climb cost)
    const buildingDist = Math.abs(bLat - prefBld.latitude) + Math.abs(bLng - prefBld.longitude);
    const floorCost = Math.max(0, (r.floor_number || 1) - 1) * 0.5;
    const g = Number((buildingDist * 2 + floorCost).toFixed(2));

    // h(n): heuristic estimate of mismatch penalty to ideal goal state (lower is better)
    let h = 0;
    const hBreakdown = {};

    // Category mismatch
    if (targetCategory && targetCategory !== 'Any' && r.category !== targetCategory) {
      h += 12;
      hBreakdown.categoryPenalty = 12;
    } else {
      hBreakdown.categoryPenalty = 0;
    }

    // Capacity mismatch
    const capDiff = r.capacity - Number(participants || 1);
    if (capDiff < 0) {
      const capPen = Math.min(40, Math.abs(capDiff) * 0.8 + 15);
      h += capPen;
      hBreakdown.capacityPenalty = Number(capPen.toFixed(2));
    } else {
      // Slight penalty for extreme over-provisioning (e.g. booking 200-seat hall for 10 people)
      const wastePen = Math.min(8, (capDiff / Math.max(10, Number(participants || 1))) * 2);
      h += wastePen;
      hBreakdown.capacityPenalty = Number(wastePen.toFixed(2));
    }

    // Missing required facilities
    const resFacLower = (r.facilities || []).map((f) => f.toLowerCase());
    const missingFacs = reqFacs.filter((f) => !resFacLower.includes(f.toLowerCase()));
    const facPen = missingFacs.length * 8;
    h += facPen;
    hBreakdown.facilityPenalty = facPen;

    // Availability penalty
    if (r.availability_status !== 'available') {
      const availPen = onlyAvailable ? 50 : 25;
      h += availPen;
      hBreakdown.availabilityPenalty = availPen;
    } else {
      hBreakdown.availabilityPenalty = 0;
    }

    h = Number(h.toFixed(2));
    const f = Number((g + h).toFixed(2));

    // Normalized suitability score (0 - 100) for user-friendly display
    const suitabilityScore = Math.max(5, Math.min(100, Math.round(100 - f * 1.4)));

    candidates.push({
      id: r.id,
      resource_code: r.resource_code,
      name: r.name,
      category: r.category,
      building_name: r.building_name,
      floor_number: r.floor_number,
      capacity: r.capacity,
      availability_status: r.availability_status,
      facilities: r.facilities,
      operating_start: r.operating_start,
      operating_end: r.operating_end,
      g,
      h,
      f,
      hBreakdown,
      missingFacilities: missingFacs,
      suitabilityScore,
    });
  }

  // Priority queue expansion order: sort by lowest f(n) = g(n) + h(n)
  candidates.sort((a, b) => a.f - b.f || a.h - b.h);

  // Simulate A* priority queue expansion until optimal feasible goal is popped
  let goalNode = null;
  for (let i = 0; i < candidates.length; i++) {
    const node = candidates[i];
    const isOptimalGoal =
      i === 0 && (!onlyAvailable || node.availability_status === 'available');
    exploredNodes.push({
      step: i + 1,
      resource_code: node.resource_code,
      name: node.name,
      building_name: node.building_name,
      g: node.g,
      h: node.h,
      f: node.f,
      suitabilityScore: node.suitabilityScore,
      status: node.availability_status,
      selected: isOptimalGoal || (!goalNode && node.availability_status === 'available'),
    });
    if (!goalNode && (!onlyAvailable || node.availability_status === 'available')) {
      goalNode = node;
    }
    if (goalNode && exploredNodes.length >= Math.min(candidates.length, 6)) {
      break;
    }
  }

  return {
    algorithm: 'A* Search (f(n) = g(n) + h(n))',
    module: 'Module III – Informed Search',
    startingNode: `START (${prefBld.name})`,
    goalNode: goalNode ? `${goalNode.name} [${goalNode.resource_code}]` : 'No feasible goal found',
    heuristicFormula: 'h(n) = categoryPenalty + capacityPenalty + facilityPenalty + availabilityPenalty',
    pathCostFormula: 'g(n) = 2 * ManhattanDistance(building, preferredBuilding) + 0.5 * (floor - 1)',
    recommendedResource: goalNode,
    exploredNodes,
    topCandidates: candidates.slice(0, 5),
    explanation: goalNode
      ? `A* Search expanded nodes ordered by lowest total cost f(n) = g(n) + h(n). Optimal goal "${goalNode.name}" achieved g=${goalNode.g}, h=${goalNode.h}, f=${goalNode.f} (Suitability: ${goalNode.suitabilityScore}%).`
      : 'No available resource satisfied the search criteria.',
  };
}

module.exports = { runAStarSearch };
