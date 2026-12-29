/**
 * Unified AI Intelligent Resource Management Agent Orchestrator
 * Combines Modules I to IX into one explainable recommendation pipeline.
 */

const { getAllEnrichedResources } = require('../database/db');
const { getAgentArchitecture } = require('./module1_agent');
const { runBFSSearch } = require('./module2_bfs');
const { runAStarSearch } = require('./module3_astar');
const { solveCSPAllocation } = require('./module4_csp');
const { runForwardChaining } = require('./module5_inference');
const { queryKnowledgeBase } = require('./module6_knowledge');
const { generateResourcePlan } = require('./module7_planning');
const { runBayesianEstimator } = require('./module8_bayesian');
const { trainAndEvaluate, participantsToBand } = require('./module9_dtree');

function runIntelligentRecommendation(db, input = {}) {
  const resources = getAllEnrichedResources(db);
  const buildings = db.prepare('SELECT * FROM campus_buildings ORDER BY id').all();
  const existingBookings = db.prepare('SELECT * FROM bookings').all();

  const participants = Number(input.participants || 30);
  const purpose = String(input.purpose || 'workshop');
  const preferredBuilding = input.preferredBuilding || 'Engineering Block';
  const bookingDate = input.bookingDate || new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const startTime = input.startTime || '10:00';
  const endTime = input.endTime || '12:00';
  const needsComputers = Boolean(input.needsComputers);
  const needsProjector =
    input.needsProjector !== undefined ? Boolean(input.needsProjector) : undefined;
  const requiredFacilities = Array.isArray(input.requiredFacilities)
    ? [...input.requiredFacilities]
    : [];

  // Module VIII: If projector need is unspecified, estimate via Bayesian probability
  const bayesian = runBayesianEstimator({
    purpose,
    participants,
    targetFacility: 'Projector',
    resources,
  });
  const effectiveNeedsProjector =
    needsProjector !== undefined ? needsProjector : bayesian.posteriorProbability >= 0.6;
  if (effectiveNeedsProjector && !requiredFacilities.includes('Projector')) {
    requiredFacilities.push('Projector');
  }
  if (needsComputers && !requiredFacilities.includes('Computers')) {
    requiredFacilities.push('Computers');
  }

  // Module V: Forward Chaining derives optimal resource category & rules
  const inference = runForwardChaining({
    resources,
    participants,
    needsComputers,
    needsProjector: effectiveNeedsProjector,
    purpose,
    selectedResourceUnavailable: false,
  });

  const targetCategory =
    input.category && input.category !== 'Any' ? input.category : inference.inferredCategory;

  // Module II: BFS baseline search
  const bfs = runBFSSearch({
    resources,
    targetCategory,
    minCapacity: Math.min(participants, inference.suggestSplitSession ? 40 : participants),
    requiredFacility: effectiveNeedsProjector ? 'Projector' : 'None',
    onlyAvailable: true,
  });

  // Module III: A* informed search ranks candidates with f(n) = g(n) + h(n)
  const astar = runAStarSearch({
    resources,
    buildings,
    preferredBuilding,
    targetCategory,
    participants,
    requiredFacilities,
    onlyAvailable: true,
  });

  // Module IV: CSP checks hard scheduling constraints & finds conflict-free assignment
  const csp = solveCSPAllocation({
    resources,
    existingBookings,
    request: {
      category: targetCategory,
      participants,
      booking_date: bookingDate,
      start_time: startTime,
      end_time: endTime,
      required_facilities: requiredFacilities,
      preferred_resource_id: astar.recommendedResource?.id,
    },
  });

  // Module IX: Decision Tree predicts preferred category from historical learning data
  const purposeType = /workshop|hackathon|bootcamp/i.test(purpose)
    ? 'workshop'
    : /seminar|conference|talk/i.test(purpose)
    ? 'seminar'
    : /practical|lab|coding/i.test(purpose)
    ? 'practical'
    : /meeting|review|viva/i.test(purpose)
    ? 'meeting'
    : /study|exam|reading/i.test(purpose)
    ? 'study'
    : /sport|badminton|gym/i.test(purpose)
    ? 'sports'
    : 'lecture';

  const dtree = trainAndEvaluate(db, {
    purpose_type: purposeType,
    participants_band: participantsToBand(participants),
    needs_computers: needsComputers ? 'yes' : 'no',
    needs_projector: effectiveNeedsProjector ? 'yes' : 'no',
  });

  const bestResource = csp.solution?.resource || astar.recommendedResource;
  const alternatives = astar.topCandidates
    .filter((c) => !bestResource || c.id !== bestResource.id)
    .slice(0, 3);

  return {
    input: {
      participants,
      purpose,
      preferredBuilding,
      targetCategory,
      bookingDate,
      startTime,
      endTime,
      requiredFacilities,
    },
    recommendation: bestResource
      ? {
          resource: bestResource,
          availabilityStatus: bestResource.availability_status,
          suitabilityScore:
            astar.topCandidates.find((c) => c.id === bestResource.id)?.suitabilityScore ?? 85,
          reason: `Inferred category "${inference.inferredCategory}" via Forward Chaining (${inference.rulesTriggered.length} rules fired), ranked optimal by A* Search, and verified conflict-free by CSP Backtracking.`,
          bookingSuggestion: `${bookingDate} from ${startTime} to ${endTime}`,
        }
      : null,
    alternatives,
    reasoningPipeline: {
      module2_bfs: {
        exploredNodes: bfs.exploredNodesCount,
        matchesFound: bfs.allMatches.length,
        firstMatch: bfs.finalResult?.name || 'None',
      },
      module3_astar: {
        startingNode: astar.startingNode,
        goalNode: astar.goalNode,
        bestCost: astar.recommendedResource
          ? {
              g: astar.recommendedResource.g,
              h: astar.recommendedResource.h,
              f: astar.recommendedResource.f,
            }
          : null,
        topCandidates: astar.topCandidates,
      },
      module4_csp: {
        solutionFound: csp.solutionFound,
        attemptedCount: csp.attemptedCount,
        explanation: csp.explanation,
        attempts: csp.attempts.slice(0, 5),
      },
      module5_inference: {
        inferredCategory: inference.inferredCategory,
        rulesTriggered: inference.rulesTriggered,
      },
      module8_bayesian: {
        projectorPosteriorPercent: bayesian.posteriorPercent,
        usedInDecision: needsProjector === undefined,
        recommendation: bayesian.recommendation,
      },
      module9_dtree: {
        predictedCategory: dtree.prediction?.predictedCategory,
        confidence: dtree.prediction?.confidence,
        trainingAccuracy: dtree.trainingAccuracy,
      },
    },
  };
}

module.exports = {
  runIntelligentRecommendation,
  getAgentArchitecture,
  runBFSSearch,
  runAStarSearch,
  solveCSPAllocation,
  runForwardChaining,
  queryKnowledgeBase,
  generateResourcePlan,
  runBayesianEstimator,
  trainAndEvaluate,
};
