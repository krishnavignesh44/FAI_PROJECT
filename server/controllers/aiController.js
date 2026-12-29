const { getDb, getAllEnrichedResources } = require('../database/db');
const ai = require('../ai');
const { processChatQuery } = require('../ai/chatbot');
const { reasonOverKB } = require('../ai/module6_knowledge');
const { participantsToBand } = require('../ai/module9_dtree');

function getAgentInfo(req, res) {
  try {
    const db = getDb();
    const totalResources = db.prepare('SELECT COUNT(*) as c FROM resources').get().c;
    const availableResources = db.prepare("SELECT COUNT(*) as c FROM resources WHERE availability_status='available'").get().c;
    const totalBookings = db.prepare('SELECT COUNT(*) as c FROM bookings').get().c;
    const aiRecommendedBookings = db.prepare('SELECT COUNT(*) as c FROM bookings WHERE ai_recommended=1').get().c;
    const avgUtilization = Math.round(db.prepare('SELECT AVG(utilization_score) as a FROM resources').get().a || 0);
    const kbEntries = db.prepare('SELECT COUNT(*) as c FROM knowledge_base').get().c;
    const trainingSamples = db.prepare('SELECT COUNT(*) as c FROM learning_data').get().c;

    return res.json(
      ai.getAgentArchitecture({
        totalResources,
        availableResources,
        totalBookings,
        avgUtilization,
        aiRecommendedBookings,
        kbEntries,
        trainingSamples,
      })
    );
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

function recommend(req, res) {
  try {
    const db = getDb();
    const result = ai.runIntelligentRecommendation(db, req.body || {});
    return res.json(result);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

function runBFS(req, res) {
  try {
    const db = getDb();
    const resources = getAllEnrichedResources(db);
    return res.json(ai.runBFSSearch({ resources, ...(req.body || {}) }));
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

function runAStar(req, res) {
  try {
    const db = getDb();
    const resources = getAllEnrichedResources(db);
    const buildings = db.prepare('SELECT * FROM campus_buildings ORDER BY id').all();
    return res.json(ai.runAStarSearch({ resources, buildings, ...(req.body || {}) }));
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

function runCSP(req, res) {
  try {
    const db = getDb();
    const resources = getAllEnrichedResources(db);
    const existingBookings = db.prepare('SELECT * FROM bookings').all();
    const body = req.body || {};
    return res.json(
      ai.solveCSPAllocation({
        resources,
        existingBookings,
        request: {
          category: body.category || 'Any',
          participants: Number(body.participants || 30),
          booking_date: body.booking_date || new Date(Date.now() + 86400000).toISOString().split('T')[0],
          start_time: body.start_time || '10:00',
          end_time: body.end_time || '12:00',
          required_facilities: Array.isArray(body.required_facilities) ? body.required_facilities : [],
          preferred_resource_id: body.preferred_resource_id || null,
        },
      })
    );
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

function runInference(req, res) {
  try {
    const db = getDb();
    const resources = getAllEnrichedResources(db);
    return res.json(ai.runForwardChaining({ resources, ...(req.body || {}) }));
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

function getKnowledgeBase(req, res) {
  try {
    const db = getDb();
    const { search, entityType, reasonQuery } = req.query;
    const kb = ai.queryKnowledgeBase(db, { search, entityType });
    const reasoning = reasonQuery ? reasonOverKB(db, reasonQuery) : null;
    return res.json({ ...kb, reasoning });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

function runPlanning(req, res) {
  try {
    const db = getDb();
    const resources = getAllEnrichedResources(db);
    const existingBookings = db.prepare('SELECT * FROM bookings').all();
    return res.json(ai.generateResourcePlan({ resources, existingBookings, ...(req.body || {}) }));
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

function runBayesian(req, res) {
  try {
    const db = getDb();
    const resources = getAllEnrichedResources(db);
    return res.json(ai.runBayesianEstimator({ resources, ...(req.body || {}) }));
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

function runDecisionTree(req, res) {
  try {
    const db = getDb();
    const input = req.body && Object.keys(req.body).length > 0 ? req.body : {
      purpose_type: 'workshop',
      participants: 80,
      needs_computers: 'no',
      needs_projector: 'yes',
    };
    return res.json(ai.trainAndEvaluate(db, input));
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

function addLearningSample(req, res) {
  try {
    const db = getDb();
    const {
      purpose_type = 'workshop',
      participants = 40,
      participants_band,
      needs_computers = 'no',
      needs_projector = 'yes',
      preferred_building = 'Any',
      recommended_category = 'Seminar Hall',
      user_satisfied = 'yes',
    } = req.body || {};

    const band = participants_band || participantsToBand(participants);
    db.prepare(`
      INSERT INTO learning_data (
        purpose_type, participants_band, needs_computers, needs_projector,
        preferred_building, recommended_category, user_satisfied, source
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'user_feedback')
    `).run(
      purpose_type,
      band,
      needs_computers === true || needs_computers === 'yes' ? 'yes' : 'no',
      needs_projector === true || needs_projector === 'yes' ? 'yes' : 'no',
      preferred_building,
      recommended_category,
      user_satisfied === 'no' ? 'no' : 'yes'
    );

    const retrained = ai.trainAndEvaluate(db, {
      purpose_type,
      participants_band: band,
      needs_computers,
      needs_projector,
    });
    return res.status(201).json({
      message: 'Training sample added and Decision Tree retrained successfully.',
      ...retrained,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

function chat(req, res) {
  try {
    const { message } = req.body || {};
    if (!message || !String(message).trim()) {
      return res.status(400).json({ error: 'Please enter a message.' });
    }
    const db = getDb();
    return res.json(processChatQuery(db, req.user, message));
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

module.exports = {
  getAgentInfo,
  recommend,
  runBFS,
  runAStar,
  runCSP,
  runInference,
  getKnowledgeBase,
  runPlanning,
  runBayesian,
  runDecisionTree,
  addLearningSample,
  chat,
};
