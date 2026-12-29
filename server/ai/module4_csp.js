/**
 * MODULE IV – OPTIMAL DECISIONS
 * Constraint Satisfaction Problem (CSP) with Backtracking Search.
 * Finds a valid, conflict-free campus resource assignment that satisfies
 * all hard constraints (no overlapping bookings, capacity, facilities,
 * operating hours, and availability status).
 */

function timeToMinutes(t) {
  const [h, m] = String(t || '00:00').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function timesOverlap(startA, endA, startB, endB) {
  return timeToMinutes(startA) < timeToMinutes(endB) && timeToMinutes(startB) < timeToMinutes(endA);
}

function evaluateResourceConstraints(resource, request, existingBookings = []) {
  const violations = [];
  const checks = [];

  // C1: Availability status
  const c1Pass = resource.availability_status === 'available';
  checks.push({
    constraint: 'C1: Resource Availability',
    passed: c1Pass,
    detail: c1Pass ? 'Status is available' : `Status is ${resource.availability_status}`,
  });
  if (!c1Pass) violations.push(`Resource is currently ${resource.availability_status}`);

  // C2: Capacity constraint
  const needed = Number(request.participants || 1);
  const c2Pass = resource.capacity >= needed;
  checks.push({
    constraint: 'C2: Capacity Accommodation',
    passed: c2Pass,
    detail: `Capacity ${resource.capacity} ${c2Pass ? '>=' : '<'} ${needed} participants`,
  });
  if (!c2Pass) violations.push(`Capacity (${resource.capacity}) is below required ${needed}`);

  // C3: Operating hours constraint
  const reqStart = timeToMinutes(request.start_time);
  const reqEnd = timeToMinutes(request.end_time);
  const opStart = timeToMinutes(resource.operating_start);
  const opEnd = timeToMinutes(resource.operating_end);
  const c3Pass = reqStart < reqEnd && reqStart >= opStart && reqEnd <= opEnd;
  checks.push({
    constraint: 'C3: Operating Hours',
    passed: c3Pass,
    detail: `Requested ${request.start_time}-${request.end_time} vs Hours ${resource.operating_start}-${resource.operating_end}`,
  });
  if (!c3Pass) {
    violations.push(`Outside operating hours (${resource.operating_start}–${resource.operating_end})`);
  }

  // C4: Required facilities constraint
  const reqFacs = (request.required_facilities || []).filter(Boolean);
  const resFacsLower = (resource.facilities || []).map((f) => f.toLowerCase());
  const missingFacs = reqFacs.filter((f) => !resFacsLower.includes(f.toLowerCase()));
  const c4Pass = missingFacs.length === 0;
  checks.push({
    constraint: 'C4: Required Facilities',
    passed: c4Pass,
    detail: c4Pass
      ? reqFacs.length > 0 ? `All required facilities present (${reqFacs.join(', ')})` : 'No mandatory facilities'
      : `Missing: ${missingFacs.join(', ')}`,
  });
  if (!c4Pass) violations.push(`Missing facilities: ${missingFacs.join(', ')}`);

  // C5: No overlapping bookings constraint (Conflict Detection)
  const conflict = existingBookings.find(
    (b) =>
      b.resource_id === resource.id &&
      b.booking_date === request.booking_date &&
      ['approved', 'pending'].includes(b.status) &&
      timesOverlap(request.start_time, request.end_time, b.start_time, b.end_time)
  );
  const c5Pass = !conflict;
  checks.push({
    constraint: 'C5: No Schedule Overlap',
    passed: c5Pass,
    detail: c5Pass
      ? 'No conflicting booking found'
      : `Conflicts with "${conflict.purpose}" (${conflict.start_time}–${conflict.end_time}, ${conflict.status})`,
  });
  if (!c5Pass) {
    violations.push(`Overlaps with existing booking "${conflict.purpose}" (${conflict.start_time}–${conflict.end_time})`);
  }

  return {
    resourceId: resource.id,
    resourceCode: resource.resource_code,
    resourceName: resource.name,
    satisfied: violations.length === 0,
    checks,
    violations,
    conflict,
  };
}

function solveCSPAllocation({ resources, existingBookings, request }) {
  // Variable: Booking Request -> Domain: Campus Resources (filtered by optional category first)
  let domain = [...resources];
  if (request.category && request.category !== 'Any') {
    const exact = domain.filter((r) => r.category === request.category);
    if (exact.length > 0) domain = [...exact, ...domain.filter((r) => r.category !== request.category)];
  }

  // If a preferred resource is requested, try it first to demonstrate conflict detection & backtracking
  if (request.preferred_resource_id) {
    const prefIdx = domain.findIndex((r) => r.id === Number(request.preferred_resource_id));
    if (prefIdx > 0) {
      const [pref] = domain.splice(prefIdx, 1);
      domain.unshift(pref);
    }
  }

  const attempts = [];
  let solution = null;

  // Backtracking search over domain values
  for (const resource of domain) {
    const evaluation = evaluateResourceConstraints(resource, request, existingBookings);
    attempts.push({
      attempt: attempts.length + 1,
      resourceCode: resource.resource_code,
      resourceName: resource.name,
      category: resource.category,
      capacity: resource.capacity,
      decision: evaluation.satisfied ? 'ASSIGNED' : 'BACKTRACK',
      violations: evaluation.violations,
      checks: evaluation.checks,
    });

    if (evaluation.satisfied) {
      solution = {
        resource,
        checks: evaluation.checks,
        assignedSlot: `${request.booking_date} ${request.start_time}–${request.end_time}`,
      };
      break;
    }
  }

  return {
    algorithm: 'Constraint Satisfaction Problem (CSP) with Backtracking',
    module: 'Module IV – Optimal Decisions',
    variable: 'AssignedResource(BookingRequest)',
    constraints: [
      'C1: Resource status must be available (not maintenance/occupied)',
      'C2: Resource capacity >= requested participants',
      'C3: Booking time must lie within resource operating hours',
      'C4: All required facilities must be present',
      'C5: Zero overlap with existing approved/pending bookings',
    ],
    domainSize: domain.length,
    attemptedCount: attempts.length,
    attempts,
    solutionFound: Boolean(solution),
    solution,
    explanation: solution
      ? `CSP Backtracking tested ${attempts.length} candidate(s) and assigned "${solution.resource.name}" (${solution.resource.resource_code}) with all 5 hard constraints satisfied.`
      : `CSP Backtracking exhausted ${attempts.length} candidate(s). No valid conflict-free resource satisfies all constraints simultaneously.`,
  };
}

module.exports = {
  solveCSPAllocation,
  evaluateResourceConstraints,
  timesOverlap,
  timeToMinutes,
};
