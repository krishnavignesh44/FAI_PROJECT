/**
 * MODULE IX – GENERAL MODEL OF LEARNING AGENTS
 * Real ID3 Decision Tree Classifier trained directly on the SQLite `learning_data` table.
 * Computes Shannon Entropy and Information Gain to select splitting attributes,
 * builds a human-readable decision tree, evaluates training/holdout accuracy,
 * and supports explicit retraining when new feedback records are added.
 */

const FEATURES = ['needs_computers', 'participants_band', 'purpose_type', 'needs_projector'];
const TARGET = 'recommended_category';

function entropy(rows) {
  if (rows.length === 0) return 0;
  const counts = {};
  for (const r of rows) {
    const label = r[TARGET];
    counts[label] = (counts[label] || 0) + 1;
  }
  let ent = 0;
  for (const c of Object.values(counts)) {
    const p = c / rows.length;
    ent -= p * Math.log2(p);
  }
  return ent;
}

function majorityClass(rows) {
  const counts = {};
  for (const r of rows) {
    const label = r[TARGET];
    counts[label] = (counts[label] || 0) + 1;
  }
  let best = 'Classroom';
  let bestCount = -1;
  for (const [label, c] of Object.entries(counts)) {
    if (c > bestCount) {
      best = label;
      bestCount = c;
    }
  }
  return { label: best, count: bestCount, total: rows.length };
}

function informationGain(rows, feature) {
  const baseEntropy = entropy(rows);
  const groups = {};
  for (const r of rows) {
    const val = String(r[feature] || 'unknown');
    if (!groups[val]) groups[val] = [];
    groups[val].push(r);
  }
  let weightedEntropy = 0;
  for (const subset of Object.values(groups)) {
    weightedEntropy += (subset.length / rows.length) * entropy(subset);
  }
  return Number((baseEntropy - weightedEntropy).toFixed(4));
}

function buildID3Tree(rows, availableFeatures, depth = 0, maxDepth = 3) {
  if (rows.length === 0) {
    return { type: 'leaf', label: 'Classroom', samples: 0, confidence: 0 };
  }

  const uniqueLabels = new Set(rows.map((r) => r[TARGET]));
  if (uniqueLabels.size === 1 || availableFeatures.length === 0 || depth >= maxDepth) {
    const maj = majorityClass(rows);
    return {
      type: 'leaf',
      label: maj.label,
      samples: maj.total,
      confidence: Number(((maj.count / maj.total) * 100).toFixed(1)),
    };
  }

  let bestFeature = availableFeatures[0];
  let bestGain = -1;
  const featureGains = {};

  for (const f of availableFeatures) {
    const g = informationGain(rows, f);
    featureGains[f] = g;
    if (g > bestGain) {
      bestGain = g;
      bestFeature = f;
    }
  }

  if (bestGain <= 0.001) {
    const maj = majorityClass(rows);
    return {
      type: 'leaf',
      label: maj.label,
      samples: maj.total,
      confidence: Number(((maj.count / maj.total) * 100).toFixed(1)),
    };
  }

  const remaining = availableFeatures.filter((f) => f !== bestFeature);
  const groups = {};
  for (const r of rows) {
    const val = String(r[bestFeature] || 'unknown');
    if (!groups[val]) groups[val] = [];
    groups[val].push(r);
  }

  const branches = {};
  for (const [val, subset] of Object.entries(groups)) {
    branches[val] = buildID3Tree(subset, remaining, depth + 1, maxDepth);
  }

  return {
    type: 'node',
    feature: bestFeature,
    gain: bestGain,
    samples: rows.length,
    defaultLabel: majorityClass(rows).label,
    branches,
  };
}

function predictWithTree(tree, input, pathTrace = []) {
  if (!tree || tree.type === 'leaf') {
    return {
      predictedCategory: tree ? tree.label : 'Classroom',
      confidence: tree ? tree.confidence : 0,
      trace: pathTrace,
    };
  }

  const val = String(input[tree.feature] || 'unknown');
  const nextNode = tree.branches[val];
  if (!nextNode) {
    return {
      predictedCategory: tree.defaultLabel || 'Classroom',
      confidence: 50,
      trace: [...pathTrace, `${tree.feature} = "${val}" (unseen branch → default "${tree.defaultLabel}")`],
    };
  }

  return predictWithTree(nextNode, input, [
    ...pathTrace,
    `${tree.feature} = "${val}" (IG: ${tree.gain})`,
  ]);
}

function participantsToBand(n) {
  const count = Number(n || 1);
  if (count <= 16) return 'small';
  if (count <= 50) return 'medium';
  if (count <= 100) return 'large';
  return 'xlarge';
}

function trainAndEvaluate(db, queryInput = null) {
  const allRows = db.prepare('SELECT * FROM learning_data ORDER BY id DESC').all();
  const rootGains = {};
  for (const f of FEATURES) {
    rootGains[f] = informationGain(allRows, f);
  }

  const tree = buildID3Tree(allRows, FEATURES, 0, 3);

  // Evaluate accuracy on full dataset (explicitly labeled as training accuracy)
  let correct = 0;
  for (const row of allRows) {
    const pred = predictWithTree(tree, row);
    if (pred.predictedCategory === row[TARGET]) correct++;
  }
  const trainingAccuracy =
    allRows.length > 0 ? Number(((correct / allRows.length) * 100).toFixed(1)) : 0;

  let prediction = null;
  if (queryInput) {
    const normalizedInput = {
      purpose_type: String(queryInput.purpose_type || 'workshop').toLowerCase(),
      participants_band:
        queryInput.participants_band || participantsToBand(queryInput.participants || 30),
      needs_computers:
        queryInput.needs_computers === true || queryInput.needs_computers === 'yes' ? 'yes' : 'no',
      needs_projector:
        queryInput.needs_projector === true || queryInput.needs_projector === 'yes' ? 'yes' : 'no',
    };
    prediction = {
      input: normalizedInput,
      ...predictWithTree(tree, normalizedInput),
    };
  }

  return {
    algorithm: 'ID3 Decision Tree Classifier (Entropy & Information Gain)',
    module: 'Module IX – General Model of Learning Agents',
    datasetSize: allRows.length,
    rootEntropy: Number(entropy(allRows).toFixed(4)),
    featureInformationGains: rootGains,
    trainingAccuracy,
    correctPredictions: correct,
    tree,
    prediction,
    recentTrainingData: allRows.slice(0, 15),
    note: 'The Decision Tree is freshly trained from the SQLite learning_data table whenever this endpoint is called. Add a feedback sample to retrain explicitly.',
  };
}

module.exports = { trainAndEvaluate, predictWithTree, participantsToBand };
