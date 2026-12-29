/**
 * MODULE VIII – UNCERTAINTY IN AI
 * Bayesian Probability Engine using Bayes' Theorem:
 *   P(H | E) = [ P(E | H) * P(H) ] / P(E)
 * Estimates the probability that a user needs a specific facility (e.g., Projector
 * or Computers) when their booking request is incomplete or uncertain.
 * Clearly distinguishes probabilistic estimates from confirmed DB availability.
 */

// Empirical priors & conditional likelihood tables derived from campus booking patterns
const PRIOR_PROBABILITIES = {
  Projector: 0.58,
  Computers: 0.34,
  'Audio System': 0.28,
  'Video Conferencing': 0.18,
};

const LIKELIHOODS = {
  Projector: {
    workshop: { pEgivenH: 0.92, pEgivenNotH: 0.18 },
    seminar: { pEgivenH: 0.95, pEgivenNotH: 0.12 },
    lecture: { pEgivenH: 0.85, pEgivenNotH: 0.25 },
    meeting: { pEgivenH: 0.55, pEgivenNotH: 0.48 },
    practical: { pEgivenH: 0.72, pEgivenNotH: 0.35 },
    study: { pEgivenH: 0.12, pEgivenNotH: 0.62 },
    sports: { pEgivenH: 0.05, pEgivenNotH: 0.75 },
  },
  Computers: {
    practical: { pEgivenH: 0.96, pEgivenNotH: 0.08 },
    workshop: { pEgivenH: 0.58, pEgivenNotH: 0.32 },
    study: { pEgivenH: 0.35, pEgivenNotH: 0.42 },
    lecture: { pEgivenH: 0.18, pEgivenNotH: 0.55 },
    seminar: { pEgivenH: 0.12, pEgivenNotH: 0.62 },
    meeting: { pEgivenH: 0.22, pEgivenNotH: 0.48 },
    sports: { pEgivenH: 0.02, pEgivenNotH: 0.78 },
  },
  'Audio System': {
    seminar: { pEgivenH: 0.94, pEgivenNotH: 0.14 },
    workshop: { pEgivenH: 0.82, pEgivenNotH: 0.26 },
    lecture: { pEgivenH: 0.42, pEgivenNotH: 0.45 },
    meeting: { pEgivenH: 0.15, pEgivenNotH: 0.55 },
    practical: { pEgivenH: 0.18, pEgivenNotH: 0.52 },
    study: { pEgivenH: 0.04, pEgivenNotH: 0.68 },
    sports: { pEgivenH: 0.22, pEgivenNotH: 0.58 },
  },
  'Video Conferencing': {
    meeting: { pEgivenH: 0.78, pEgivenNotH: 0.24 },
    seminar: { pEgivenH: 0.62, pEgivenNotH: 0.30 },
    workshop: { pEgivenH: 0.45, pEgivenNotH: 0.36 },
    lecture: { pEgivenH: 0.25, pEgivenNotH: 0.45 },
    practical: { pEgivenH: 0.12, pEgivenNotH: 0.52 },
    study: { pEgivenH: 0.08, pEgivenNotH: 0.58 },
    sports: { pEgivenH: 0.02, pEgivenNotH: 0.65 },
  },
};

function computeBayes(priorH, pEgivenH, pEgivenNotH) {
  const priorNotH = 1 - priorH;
  const pE = pEgivenH * priorH + pEgivenNotH * priorNotH;
  const posterior = pE > 0 ? (pEgivenH * priorH) / pE : priorH;
  return {
    prior: Number(priorH.toFixed(4)),
    conditionalGivenH: Number(pEgivenH.toFixed(4)),
    conditionalGivenNotH: Number(pEgivenNotH.toFixed(4)),
    evidenceProb: Number(pE.toFixed(4)),
    posterior: Number(posterior.toFixed(4)),
    posteriorPercent: Number((posterior * 100).toFixed(1)),
  };
}

function runBayesianEstimator({
  purpose = 'workshop',
  participants = 60,
  targetFacility = 'Projector',
  resources = [],
}) {
  const normPurpose = String(purpose || 'lecture').toLowerCase();
  let purposeKey = 'lecture';
  if (/workshop|hackathon|bootcamp/.test(normPurpose)) purposeKey = 'workshop';
  else if (/seminar|conference|symposium|talk/.test(normPurpose)) purposeKey = 'seminar';
  else if (/practical|lab|coding|programming/.test(normPurpose)) purposeKey = 'practical';
  else if (/meeting|review|viva|discussion/.test(normPurpose)) purposeKey = 'meeting';
  else if (/study|exam|revision|reading/.test(normPurpose)) purposeKey = 'study';
  else if (/sport|badminton|match|gym/.test(normPurpose)) purposeKey = 'sports';

  const facilityKeys = Object.keys(PRIOR_PROBABILITIES);
  const estimates = facilityKeys.map((fac) => {
    const prior = PRIOR_PROBABILITIES[fac];
    const table = LIKELIHOODS[fac][purposeKey] || { pEgivenH: 0.5, pEgivenNotH: 0.5 };
    // Adjust likelihood slightly upward for larger groups needing Audio/Projector
    let adjGivenH = table.pEgivenH;
    if ((fac === 'Projector' || fac === 'Audio System') && Number(participants) >= 50) {
      adjGivenH = Math.min(0.98, adjGivenH + 0.05);
    }
    const calc = computeBayes(prior, adjGivenH, table.pEgivenNotH);
    const availableWithFac = resources.filter(
      (r) =>
        r.availability_status === 'available' &&
        r.capacity >= Number(participants || 1) &&
        (r.facilities || []).includes(fac)
    ).length;

    return {
      facility: fac,
      evidence: `purpose = "${purposeKey}" & participants = ${participants}`,
      ...calc,
      recommendation:
        calc.posterior >= 0.7
          ? 'Strongly Recommended (High Probability)'
          : calc.posterior >= 0.45
          ? 'Suggested (Moderate Probability)'
          : 'Optional (Low Probability)',
      confirmedAvailableRooms: availableWithFac,
    };
  });

  const primary = estimates.find((e) => e.facility === targetFacility) || estimates[0];

  return {
    algorithm: "Bayes' Theorem Probabilistic Inference",
    module: 'Module VIII – Uncertainty in AI',
    formula: 'P(H | E) = [ P(E | H) × P(H) ] / [ P(E | H)×P(H) + P(E | ¬H)×P(¬H) ]',
    hypothesis: `User needs "${primary.facility}" even though not explicitly specified`,
    evidence: primary.evidence,
    priorProbability: primary.prior,
    conditionalProbability: primary.conditionalGivenH,
    marginalEvidenceProbability: primary.evidenceProb,
    posteriorProbability: primary.posterior,
    posteriorPercent: primary.posteriorPercent,
    recommendation: primary.recommendation,
    allEstimates: estimates,
    disclaimer:
      'Bayesian posterior probabilities represent estimated user needs under uncertainty. They are strictly separate from confirmed resource availability retrieved from the SQLite database.',
  };
}

module.exports = { runBayesianEstimator };
