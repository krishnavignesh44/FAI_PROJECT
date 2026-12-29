/**
 * Rule-Based Natural Language Campus Assistant Chatbot
 * Performs keyword extraction & intent classification against the live SQLite database.
 */

const { getAllEnrichedResources } = require('../database/db');
const { runAStarSearch } = require('./module3_astar');
const { runForwardChaining } = require('./module5_inference');
const { runBayesianEstimator } = require('./module8_bayesian');

function extractNumber(text) {
  const m = text.match(/(\d+)/);
  return m ? Number(m[1]) : null;
}

function classifyIntent(lower) {
  if (/my booking|upcoming booking|show booking|reservation/.test(lower)) return 'MY_BOOKINGS';
  if (/alternative|replace|substitute|instead of/.test(lower)) return 'FIND_ALTERNATIVE';
  if (/workshop|hackathon|bootcamp|event/.test(lower)) return 'RECOMMEND_WORKSHOP';
  if (/computer lab|pc lab|coding lab|laboratory|\blab\b/.test(lower)) return 'FIND_LAB';
  if (/seminar|auditorium|hall/.test(lower)) return 'FIND_SEMINAR';
  if (/classroom|lecture|room/.test(lower)) return 'FIND_CLASSROOM';
  if (/projector/.test(lower)) return 'FIND_PROJECTOR';
  if (/study|library|reading|quiet/.test(lower)) return 'FIND_STUDY';
  if (/sport|badminton|gym/.test(lower)) return 'FIND_SPORTS';
  if (/available today|free today|what.*available|list resource/.test(lower)) return 'LIST_AVAILABLE';
  if (/probability|bayes|uncertain/.test(lower)) return 'BAYES_INFO';
  if (/hello|hi|hey|help/.test(lower)) return 'GREETING';
  return 'GENERAL_RECOMMEND';
}

function processChatQuery(db, user, rawMessage) {
  const message = String(rawMessage || '').trim();
  const lower = message.toLowerCase();
  const intent = classifyIntent(lower);
  const count = extractNumber(lower);
  const resources = getAllEnrichedResources(db);
  const buildings = db.prepare('SELECT * FROM campus_buildings').all();

  if (intent === 'GREETING') {
    return {
      intent,
      reply:
        "Hello! I'm CampusConnect AI Assistant. I can help you find available labs, classrooms, seminar halls, check your upcoming bookings, or recommend optimal rooms using our local AI engine.",
      suggestions: [
        'Find an available computer lab',
        'Which seminar halls can accommodate 100 students?',
        'Show my upcoming bookings',
        'Recommend a resource for a workshop with 60 students',
      ],
      resources: [],
    };
  }

  if (intent === 'MY_BOOKINGS') {
    const today = new Date().toISOString().split('T')[0];
    const rows = db
      .prepare(`
        SELECT b.*, r.name AS resource_name, r.resource_code
        FROM bookings b
        JOIN resources r ON r.id = b.resource_id
        WHERE b.user_id = ? AND b.booking_date >= ? AND b.status IN ('approved','pending')
        ORDER BY b.booking_date, b.start_time
        LIMIT 5
      `)
      .all(user.id, today);

    if (rows.length === 0) {
      return {
        intent,
        reply: 'You have no upcoming approved or pending bookings right now. Would you like me to recommend a resource to book?',
        bookings: [],
        resources: [],
      };
    }

    const lines = rows.map(
      (b) => `• ${b.resource_name} (${b.booking_date}, ${b.start_time}–${b.end_time}) — ${b.status.toUpperCase()}`
    );
    return {
      intent,
      reply: `Here are your next ${rows.length} upcoming booking(s):\n${lines.join('\n')}`,
      bookings: rows,
      resources: [],
    };
  }

  if (intent === 'FIND_LAB') {
    const minCap = count || 1;
    const matches = resources.filter(
      (r) =>
        r.category === 'Computer Laboratory' &&
        r.availability_status === 'available' &&
        r.capacity >= minCap
    );
    return {
      intent,
      reply:
        matches.length > 0
          ? `Found ${matches.length} available Computer Laboratory option(s)${count ? ` for at least ${count} students` : ''}. Top pick: ${matches[0].name} (Capacity: ${matches[0].capacity}, ${matches[0].building_name}).`
          : `No available computer labs currently match capacity >= ${minCap}. Try checking Lab 101 (40 seats) or splitting into batches.`,
      resources: matches.slice(0, 4),
    };
  }

  if (intent === 'FIND_SEMINAR') {
    const minCap = count || 50;
    const matches = resources
      .filter(
        (r) =>
          r.category === 'Seminar Hall' &&
          r.availability_status === 'available' &&
          r.capacity >= minCap
      )
      .sort((a, b) => a.capacity - b.capacity);
    return {
      intent,
      reply:
        matches.length > 0
          ? `Found ${matches.length} available Seminar Hall(s) for ${minCap}+ students: ${matches.map((m) => `${m.name} (${m.capacity} seats)`).join(', ')}.`
          : `No available seminar hall can hold ${minCap} students. Our largest venue is Science Auditorium (200 seats).`,
      resources: matches.slice(0, 4),
    };
  }

  if (intent === 'FIND_CLASSROOM' || intent === 'FIND_PROJECTOR') {
    const wantsProj = intent === 'FIND_PROJECTOR' || /projector/.test(lower);
    const matches = resources.filter((r) => {
      if (r.availability_status !== 'available') return false;
      if (intent === 'FIND_CLASSROOM' && r.category !== 'Classroom') return false;
      if (wantsProj && !(r.facilities || []).includes('Projector')) return false;
      if (count && r.capacity < count) return false;
      return true;
    });
    return {
      intent,
      reply:
        matches.length > 0
          ? `I found ${matches.length} available resource(s)${wantsProj ? ' with a Projector' : ''}. Top match: ${matches[0].name} (${matches[0].building_name}, Capacity: ${matches[0].capacity}).`
          : 'No matching available resources found for those exact criteria.',
      resources: matches.slice(0, 4),
    };
  }

  if (intent === 'FIND_STUDY') {
    const matches = resources.filter(
      (r) =>
        ['Study Space', 'Library Resource'].includes(r.category) &&
        r.availability_status === 'available'
    );
    return {
      intent,
      reply: `Here are ${matches.length} available quiet study & library spaces right now.`,
      resources: matches.slice(0, 4),
    };
  }

  if (intent === 'FIND_SPORTS') {
    const matches = resources.filter(
      (r) => r.category === 'Sports Facility' && r.availability_status === 'available'
    );
    return {
      intent,
      reply:
        matches.length > 0
          ? `Available sports facility: ${matches[0].name} (${matches[0].operating_start}–${matches[0].operating_end}).`
          : 'No sports facilities are currently available.',
      resources: matches.slice(0, 4),
    };
  }

  if (intent === 'FIND_ALTERNATIVE') {
    const matches = resources
      .filter((r) => r.availability_status === 'available' && ['Classroom', 'Seminar Hall', 'Meeting Room'].includes(r.category))
      .slice(0, 4);
    return {
      intent,
      reply:
        'Using the Conflict Fallback Rule (R10), here are the best available alternative rooms right now:',
      resources: matches,
    };
  }

  if (intent === 'LIST_AVAILABLE') {
    const avail = resources.filter((r) => r.availability_status === 'available');
    return {
      intent,
      reply: `There are currently ${avail.length} out of ${resources.length} campus resources marked available for booking today. Showing top options:`,
      resources: avail.slice(0, 5),
    };
  }

  if (intent === 'BAYES_INFO') {
    const bayes = runBayesianEstimator({ purpose: 'workshop', participants: count || 60, resources });
    return {
      intent,
      reply: `Using Bayes' Theorem for a workshop with ${count || 60} attendees, the estimated probability that a Projector is needed is ${bayes.posteriorPercent}% (${bayes.recommendation}).`,
      resources: [],
    };
  }

  // Default / Workshop / General Recommendation -> run Forward Chaining + A*
  const participants = count || (intent === 'RECOMMEND_WORKSHOP' ? 60 : 30);
  const needsComputers = /computer|pc|coding|lab|practical/.test(lower);
  const needsProjector = /projector|slides|workshop|seminar|presentation/.test(lower);

  const inf = runForwardChaining({
    resources,
    participants,
    needsComputers,
    needsProjector,
    purpose: message,
  });

  const astar = runAStarSearch({
    resources,
    buildings,
    preferredBuilding: 'Engineering Block',
    targetCategory: inf.inferredCategory,
    participants,
    requiredFacilities: Array.from(inf.mandatoryFacilities || []),
    onlyAvailable: true,
  });

  const top = astar.topCandidates.slice(0, 3);
  return {
    intent,
    reply: astar.recommendedResource
      ? `Forward Chaining inferred "${inf.inferredCategory}" (${inf.rulesTriggered.length} rules fired). A* Search recommends **${astar.recommendedResource.name}** (Suitability: ${astar.recommendedResource.suitabilityScore}%, f=${astar.recommendedResource.f}).`
      : 'I could not find a matching resource for that request. Try specifying a category or participant count.',
    reasoning: {
      inferredCategory: inf.inferredCategory,
      rulesFired: inf.rulesTriggered.map((r) => `${r.ruleId}: ${r.name}`),
    },
    resources: top,
  };
}

module.exports = { processChatQuery, classifyIntent };
