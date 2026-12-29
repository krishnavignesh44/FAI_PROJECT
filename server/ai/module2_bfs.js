/**
 * MODULE II – UNINFORMED SEARCH
 * Breadth-First Search (BFS) over the campus resource state space.
 * Explores resources level-by-level (Start -> Building -> Category -> Resource)
 * without using a heuristic function.
 */

function runBFSSearch({
  resources,
  targetCategory = 'Computer Laboratory',
  minCapacity = 1,
  requiredFacility = '',
  onlyAvailable = true,
}) {
  // Build state-space tree graph: START -> Building -> Category -> Resource
  const adjacency = new Map();
  const nodeMeta = new Map();

  const addNode = (id, label, type, data = null) => {
    if (!adjacency.has(id)) {
      adjacency.set(id, []);
      nodeMeta.set(id, { id, label, type, data });
    }
  };
  const addEdge = (from, to) => {
    adjacency.get(from).push(to);
  };

  addNode('START', 'Campus Start State', 'root');

  for (const r of resources) {
    const bId = `BLD:${r.building_name}`;
    const cId = `CAT:${r.building_name}:${r.category}`;
    const rId = `RES:${r.resource_code}`;

    addNode(bId, r.building_name, 'building');
    if (!adjacency.get('START').includes(bId)) addEdge('START', bId);

    addNode(cId, `${r.category} (${r.building_code})`, 'category');
    if (!adjacency.get(bId).includes(cId)) addEdge(bId, cId);

    addNode(rId, `${r.name} [${r.resource_code}]`, 'resource', r);
    addEdge(cId, rId);
  }

  // Standard FIFO Queue BFS
  const queue = [{ id: 'START', path: ['START'], depth: 0 }];
  const visited = new Set();
  const exploredStates = [];
  const matchingResources = [];

  const isGoal = (meta) => {
    if (meta.type !== 'resource') return false;
    const r = meta.data;
    if (targetCategory && targetCategory !== 'Any' && r.category !== targetCategory) return false;
    if (r.capacity < Number(minCapacity || 1)) return false;
    if (onlyAvailable && r.availability_status !== 'available') return false;
    if (requiredFacility && requiredFacility !== 'None') {
      const hasFac = (r.facilities || []).some(
        (f) => f.toLowerCase() === requiredFacility.toLowerCase()
      );
      if (!hasFac) return false;
    }
    return true;
  };

  let firstGoalPath = null;

  while (queue.length > 0) {
    const current = queue.shift();
    if (visited.has(current.id)) continue;
    visited.add(current.id);

    const meta = nodeMeta.get(current.id);
    const goalReached = isGoal(meta);

    exploredStates.push({
      step: exploredStates.length + 1,
      nodeId: current.id,
      label: meta.label,
      type: meta.type,
      depth: current.depth,
      isGoal: goalReached,
    });

    if (goalReached) {
      matchingResources.push({
        id: meta.data.id,
        resource_code: meta.data.resource_code,
        name: meta.data.name,
        category: meta.data.category,
        building_name: meta.data.building_name,
        capacity: meta.data.capacity,
        availability_status: meta.data.availability_status,
        facilities: meta.data.facilities,
        depth: current.depth,
        path: current.path,
      });
      if (!firstGoalPath) {
        firstGoalPath = current.path;
      }
    }

    const neighbors = adjacency.get(current.id) || [];
    for (const nextId of neighbors) {
      if (!visited.has(nextId)) {
        queue.push({
          id: nextId,
          path: [...current.path, nextId],
          depth: current.depth + 1,
        });
      }
    }
  }

  return {
    algorithm: 'Breadth-First Search (BFS)',
    module: 'Module II – Uninformed Search',
    initialState: 'START (Campus Start State)',
    goalCriteria: {
      targetCategory,
      minCapacity: Number(minCapacity || 1),
      requiredFacility: requiredFacility || 'None',
      onlyAvailable,
    },
    exploredNodesCount: exploredStates.length,
    totalNodesInGraph: nodeMeta.size,
    searchPath: firstGoalPath || [],
    exploredStates,
    finalResult: matchingResources.length > 0 ? matchingResources[0] : null,
    allMatches: matchingResources,
    explanation:
      matchingResources.length > 0
        ? `BFS explored ${exploredStates.length} of ${nodeMeta.size} states level-by-level (no heuristic) and found ${matchingResources.length} matching resource(s). First optimal-depth match: ${matchingResources[0].name} at depth ${firstGoalPath.length - 1}.`
        : `BFS explored all ${exploredStates.length} reachable states and found no resource matching the given criteria.`,
  };
}

module.exports = { runBFSSearch };
