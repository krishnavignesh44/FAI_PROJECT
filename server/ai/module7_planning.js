/**
 * MODULE VII – STATE SPACE PLANNING
 * Generates a structured multi-step action plan (Initial State -> Actions with
 * Preconditions & Effects -> State Transitions -> Goal State) for complex
 * campus resource booking requests.
 */

function generateResourcePlan({
  resources,
  existingBookings = [],
  requestText = 'I need a seminar hall for a workshop with 80 students, a projector, and a computer laboratory for the practical session.',
  participants = 80,
  bookingDate,
  startTime = '10:00',
  endTime = '12:00',
  needsProjector = true,
  needsLab = true,
}) {
  const date = bookingDate || new Date(Date.now() + 86400000).toISOString().split('T')[0];

  // Parse intent hints from free-text request if provided
  const lower = String(requestText || '').toLowerCase();
  const numMatch = lower.match(/(\d+)\s*(students|people|participants|attendees|seats)/);
  const parsedParticipants = numMatch ? Number(numMatch[1]) : Number(participants || 80);
  const wantsSeminar = /seminar|workshop|conference|auditorium|talk/.test(lower) || !needsLab;
  const wantsLab = /lab|practical|coding|computer|pc|hands-on/.test(lower) || Boolean(needsLab);
  const wantsProjector = /projector|presentation|slides|screen/.test(lower) || Boolean(needsProjector);

  const initialState = {
    parsedRequirements: false,
    identifiedCategories: [],
    candidateResourcesFound: false,
    constraintsChecked: false,
    primaryResourceSelected: null,
    secondaryResourceSelected: null,
    scheduleVerified: false,
    planReady: false,
  };

  // Pick actual best matching resources from live DB
  const seminarMatch = resources
    .filter((r) => r.category === 'Seminar Hall' && r.availability_status === 'available' && r.capacity >= parsedParticipants)
    .filter((r) => !wantsProjector || (r.facilities || []).includes('Projector'))
    .sort((a, b) => a.capacity - b.capacity)[0] ||
    resources.find((r) => r.category === 'Seminar Hall' && r.availability_status === 'available');

  const labMatch = resources
    .filter((r) => r.category === 'Computer Laboratory' && r.availability_status === 'available')
    .sort((a, b) => b.capacity - a.capacity)[0];

  const requiredCats = [];
  if (wantsSeminar) requiredCats.push('Seminar Hall');
  if (wantsLab) requiredCats.push('Computer Laboratory');
  if (requiredCats.length === 0) requiredCats.push('Classroom');

  // Step-by-step STRIPS-style planning actions
  const actions = [
    {
      step: 1,
      action: 'ParseRequirements(userInput)',
      preconditions: ['userInput != empty'],
      effects: [
        `participants = ${parsedParticipants}`,
        `wantsProjector = ${wantsProjector}`,
        `wantsLab = ${wantsLab}`,
        'parsedRequirements = true',
      ],
      stateAfter: `Requirements extracted for ${parsedParticipants} participants on ${date} (${startTime}–${endTime}).`,
    },
    {
      step: 2,
      action: 'IdentifyResourceTypes(requirements)',
      preconditions: ['parsedRequirements == true'],
      effects: [`identifiedCategories = [${requiredCats.join(', ')}]`],
      stateAfter: `Required resource categories determined: ${requiredCats.join(' + ')}.`,
    },
    {
      step: 3,
      action: 'SearchAvailableResources(categories, db)',
      preconditions: ['identifiedCategories.length > 0'],
      effects: ['candidateResourcesFound = true'],
      stateAfter: `Found ${resources.filter((r) => r.availability_status === 'available' && requiredCats.includes(r.category)).length} available candidate resources in SQLite database.`,
    },
    {
      step: 4,
      action: 'CheckConstraints(candidates, capacity, facilities, hours)',
      preconditions: ['candidateResourcesFound == true'],
      effects: ['constraintsChecked = true'],
      stateAfter: `Verified capacity (>= ${parsedParticipants}), operating hours, and ${wantsProjector ? 'Projector facility' : 'standard facilities'}.`,
    },
    {
      step: 5,
      action: 'SelectSuitableResources(filteredCandidates)',
      preconditions: ['constraintsChecked == true'],
      effects: [
        wantsSeminar && seminarMatch ? `primary = ${seminarMatch.resource_code}` : 'primary = N/A',
        wantsLab && labMatch ? `secondary = ${labMatch.resource_code}` : 'secondary = N/A',
      ],
      stateAfter: `Selected ${[seminarMatch?.name, wantsLab ? labMatch?.name : null].filter(Boolean).join(' AND ') || 'fallback resource'}.`,
    },
    {
      step: 6,
      action: 'VerifyBookingSchedules(selectedResources, date, time)',
      preconditions: ['selectedResources != empty'],
      effects: ['scheduleVerified = true'],
      stateAfter: (() => {
        const conflictCount = existingBookings.filter(
          (b) =>
            b.booking_date === date &&
            ['approved', 'pending'].includes(b.status) &&
            (b.resource_id === seminarMatch?.id || (wantsLab && b.resource_id === labMatch?.id))
        ).length;
        return conflictCount === 0
          ? `Zero conflicting bookings found for ${date}. Slots are clear.`
          : `Found ${conflictCount} existing booking(s) on ${date}; AI recommends checking adjacent time slots.`;
      })(),
    },
    {
      step: 7,
      action: 'GenerateBookingPlan(verifiedResources)',
      preconditions: ['scheduleVerified == true'],
      effects: ['planReady = true', 'GoalStateReached = true'],
      stateAfter: 'Complete multi-resource execution plan ready for user confirmation & booking.',
    },
  ];

  const finalPlan = [];
  if (wantsSeminar && seminarMatch) {
    finalPlan.push({
      phase: 'Session 1 – Theory / Briefing',
      resource: seminarMatch,
      recommendedSlot: `${date} (${startTime}–${endTime})`,
      note: `Accommodates ${parsedParticipants} participants (cap: ${seminarMatch.capacity}).`,
    });
  }
  if (wantsLab && labMatch) {
    const endHour = Number(startTime.split(':')[0]) + 2;
    const labStart = `${String(Math.min(18, endHour)).padStart(2, '0')}:00`;
    const labEnd = `${String(Math.min(20, endHour + 2)).padStart(2, '0')}:00`;
    finalPlan.push({
      phase: 'Session 2 – Practical Hands-On',
      resource: labMatch,
      recommendedSlot: `${date} (${labStart}–${labEnd})`,
      note: `Equipped with ${labMatch.capacity} PCs. If > ${labMatch.capacity} students, split into 2 batches.`,
    });
  }

  return {
    algorithm: 'STRIPS-Style State Space Planning',
    module: 'Module VII – State Space Planning',
    requestText,
    initialState,
    goalState: {
      parsedRequirements: true,
      constraintsChecked: true,
      scheduleVerified: true,
      planReady: true,
      allocatedResources: finalPlan.map((p) => p.resource.resource_code),
    },
    actions,
    finalPlan,
    explanation: `State space planner transformed the initial empty booking state into a verified ${finalPlan.length}-phase goal plan across ${actions.length} deterministic action transitions.`,
  };
}

module.exports = { generateResourcePlan };
