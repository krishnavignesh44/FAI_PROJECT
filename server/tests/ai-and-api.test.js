/**
 * Automated Verification Suite for CampusConnect AI
 * Tests all 9 FAI AI modules + SQLite DB + CSP conflict detection + NLP Chatbot.
 */
const assert = require('assert');
const { getDb, getAllEnrichedResources } = require('../database/db');
const { seed } = require('../database/seed');
const ai = require('../ai');
const { evaluateResourceConstraints } = require('../ai/module4_csp');
const { processChatQuery } = require('../ai/chatbot');

console.log('Running CampusConnect AI verification suite...\n');

// Ensure DB is initialized and seeded
const db = getDb();
seed(false);
const resources = getAllEnrichedResources(db);
const buildings = db.prepare('SELECT * FROM campus_buildings').all();
const bookings = db.prepare('SELECT * FROM bookings').all();
assert(resources.length >= 15, 'Expected at least 15 seeded campus resources');
console.log(`✓ SQLite DB loaded: ${resources.length} resources, ${buildings.length} buildings, ${bookings.length} bookings`);

// Module I
const m1 = ai.getAgentArchitecture({ totalResources: resources.length });
assert(m1.peas && m1.peas.sensors.length > 0 && m1.peas.actuators.length > 0);
console.log('✓ Module I (Intelligent Agent PEAS) passed');

// Module II: BFS
const m2 = ai.runBFSSearch({ resources, targetCategory: 'Computer Laboratory', minCapacity: 25, requiredFacility: 'Projector' });
assert(m2.exploredNodesCount > 0 && m2.finalResult !== null);
console.log(`✓ Module II (BFS) passed — explored ${m2.exploredNodesCount} nodes, found "${m2.finalResult.name}"`);

// Module III: A*
const m3 = ai.runAStarSearch({ resources, buildings, preferredBuilding: 'Engineering Block', targetCategory: 'Seminar Hall', participants: 80, requiredFacilities: ['Projector'] });
assert(m3.recommendedResource && typeof m3.recommendedResource.f === 'number');
console.log(`✓ Module III (A*) passed — optimal "${m3.recommendedResource.name}" (f=${m3.recommendedResource.f})`);

// Module IV: CSP Conflict Detection
const sampleRes = resources.find((r) => r.resource_code === 'LAB-101');
const existingLabBooking = bookings.find((b) => b.resource_id === sampleRes.id && b.status === 'approved');
if (existingLabBooking) {
  const conflictCheck = evaluateResourceConstraints(
    sampleRes,
    {
      booking_date: existingLabBooking.booking_date,
      start_time: existingLabBooking.start_time,
      end_time: existingLabBooking.end_time,
      participants: 10,
      required_facilities: [],
    },
    bookings
  );
  assert.strictEqual(conflictCheck.satisfied, false, 'Expected CSP to detect double-booking conflict');
}
const m4 = ai.solveCSPAllocation({
  resources,
  existingBookings: bookings,
  request: { category: 'Computer Laboratory', participants: 30, booking_date: '2027-01-15', start_time: '10:00', end_time: '12:00', required_facilities: ['Computers'] },
});
assert(m4.solutionFound === true);
console.log(`✓ Module IV (CSP Backtracking & Conflict Detection) passed — assigned "${m4.solution.resource.resource_code}"`);

// Module V: Forward Chaining
const m5 = ai.runForwardChaining({ resources, participants: 120, needsComputers: false, needsProjector: true, purpose: 'workshop' });
assert.strictEqual(m5.inferredCategory, 'Seminar Hall');
assert(m5.rulesTriggered.length >= 2);
console.log(`✓ Module V (Forward Chaining) passed — inferred "${m5.inferredCategory}" (${m5.rulesTriggered.length} rules fired)`);

// Module VI: Knowledge Base
const m6 = ai.queryKnowledgeBase(db, { entityType: 'all' });
assert(m6.totalEntries >= 10 && m6.frames.length > 0);
console.log(`✓ Module VI (Knowledge Base) passed — ${m6.totalEntries} triples, ${m6.frames.length} resource frames`);

// Module VII: State Space Planning
const m7 = ai.generateResourcePlan({
  resources,
  existingBookings: bookings,
  requestText: 'I need a seminar hall for a workshop with 80 students, a projector, and a computer laboratory for the practical session.',
});
assert(m7.actions.length === 7 && m7.finalPlan.length === 2);
console.log(`✓ Module VII (State Space Planning) passed — ${m7.actions.length} steps, ${m7.finalPlan.length}-phase plan`);

// Module VIII: Bayesian Estimator
const m8 = ai.runBayesianEstimator({ purpose: 'workshop', participants: 60, targetFacility: 'Projector', resources });
assert(m8.posteriorProbability > 0.7 && m8.posteriorProbability <= 1);
console.log(`✓ Module VIII (Bayesian Probability) passed — P(Projector|workshop) = ${m8.posteriorPercent}%`);

// Module IX: Decision Tree Learning
const m9 = ai.trainAndEvaluate(db, { purpose_type: 'practical', participants: 30, needs_computers: 'yes', needs_projector: 'yes' });
assert(m9.trainingAccuracy >= 75 && m9.prediction.predictedCategory === 'Computer Laboratory');
console.log(`✓ Module IX (ID3 Decision Tree) passed — train accuracy ${m9.trainingAccuracy}%, predicted "${m9.prediction.predictedCategory}"`);

// Chatbot NLP
const fakeUser = { id: 1, role: 'student' };
const chatRes = processChatQuery(db, fakeUser, 'Which seminar halls can accommodate 100 students?');
assert(chatRes.intent === 'FIND_SEMINAR' && chatRes.resources.length > 0);
console.log(`✓ NLP Chatbot passed — intent "${chatRes.intent}", matched ${chatRes.resources.length} resource(s)`);

// Unified Orchestrator
const unified = ai.runIntelligentRecommendation(db, { participants: 60, purpose: 'workshop', preferredBuilding: 'Engineering Block' });
assert(unified.recommendation && unified.reasoningPipeline);
console.log(`✓ Unified AI Agent Orchestrator passed — top pick "${unified.recommendation.resource.name}"`);

console.log('\nALL TESTS PASSED SUCCESSFULLY!');
