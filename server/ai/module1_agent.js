/**
 * MODULE I – INTRODUCTION TO AI
 * Intelligent Agent Architecture (PEAS Model)
 * Defines the CampusConnect AI Resource Manager as a rational, goal-based,
 * utility-aware learning agent.
 */

function getAgentArchitecture(stats = {}) {
  return {
    module: 'Module I – Introduction to AI',
    concept: 'Intelligent Agent Architecture (PEAS Framework)',
    agentName: 'CampusConnect AI Resource Management Agent',
    agentType: 'Goal-Based, Utility-Based & Learning Agent (Hybrid)',
    environmentType: {
      observability: 'Partially Observable (live DB state is known; unstated user needs are uncertain)',
      determinism: 'Stochastic (future bookings, cancellations, and feedback vary)',
      episodicOrSequential: 'Sequential (current allocations constrain future time slots)',
      staticOrDynamic: 'Dynamic (resources can be booked or put into maintenance while planning)',
      discreteOrContinuous: 'Discrete (finite rooms, time slots, and facilities)',
      agents: 'Multi-Agent (students, faculty, and admins compete for shared campus resources)',
    },
    peas: {
      performanceMeasure: [
        'Recommendation Accuracy (Decision Tree & feedback score)',
        'Conflict Reduction Rate (0 double-bookings via CSP)',
        'Campus Resource Utilization Percentage',
        'Booking Success Rate & User Satisfaction',
        'Average Search Efficiency (nodes explored in BFS vs A*)',
      ],
      environment: [
        'SQLite Campus Resource Database (buildings, rooms, labs, halls, equipment)',
        'Real-time Booking Schedule & Recurring Academic Timetable',
        'Campus Knowledge Base (facts, relations, rules, policies)',
        'User Roles & Permissions (Student, Faculty, Administrator)',
      ],
      actuators: [
        'Search & Filter compatible campus resources',
        'Rank & Recommend optimal resources with explainable reasoning',
        'Reserve / Approve / Reject / Cancel booking requests',
        'Suggest conflict-free alternatives & multi-step plans',
        'Trigger in-app notifications & retrain Decision Tree on feedback',
      ],
      sensors: [
        'Natural language chatbot queries & structured booking form inputs',
        'Participant count, preferred building, date, time, and required facilities',
        'Live database state (availability status, operating hours, existing bookings)',
        'Historical booking patterns & user satisfaction ratings',
      ],
    },
    goal: 'Perceive user requirements, reason over campus knowledge, resolve scheduling constraints, and allocate the most suitable campus resource while maximizing utilization and eliminating booking conflicts.',
    ethicsAndSocietal: [
      'Fairness: Prevents monopolization through transparent role-based booking rules and conflict checks.',
      'Transparency: Every AI recommendation shows the exact rule, score, path, or probability used.',
      'Privacy: Stores only minimal academic profile info; passwords are bcrypt-hashed locally.',
      'Local Autonomy: All AI modules run 100% locally in JavaScript with zero paid external APIs.',
    ],
    liveMetrics: {
      totalResources: stats.totalResources ?? 0,
      availableResources: stats.availableResources ?? 0,
      totalBookings: stats.totalBookings ?? 0,
      avgUtilization: stats.avgUtilization ?? 0,
      aiRecommendedBookings: stats.aiRecommendedBookings ?? 0,
      kbEntries: stats.kbEntries ?? 0,
      trainingSamples: stats.trainingSamples ?? 0,
    },
  };
}

module.exports = { getAgentArchitecture };
