const { getDb } = require('../database/db');

function listUsers(req, res) {
  try {
    const db = getDb();
    const users = db
      .prepare('SELECT id, name, email, role, department, phone, avatar_initials, created_at FROM users ORDER BY created_at DESC')
      .all();
    return res.json({ users });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

function updateUserRole(req, res) {
  try {
    const db = getDb();
    const id = Number(req.params.id);
    const { role } = req.body || {};
    if (!['student', 'faculty', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role.' });
    }
    db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);
    return res.json({ message: 'User role updated.' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

function addKBEntry(req, res) {
  try {
    const db = getDb();
    const { entity_type = 'fact', subject, predicate, object, confidence = 1.0, description = '' } = req.body || {};
    if (!subject || !predicate || !object) {
      return res.status(400).json({ error: 'Subject, predicate, and object are required.' });
    }
    const info = db
      .prepare('INSERT INTO knowledge_base (entity_type, subject, predicate, object, confidence, description) VALUES (?, ?, ?, ?, ?, ?)')
      .run(entity_type, subject.trim(), predicate.trim(), object.trim(), Number(confidence), description.trim());
    const entry = db.prepare('SELECT * FROM knowledge_base WHERE id = ?').get(Number(info.lastInsertRowid));
    return res.status(201).json({ entry, message: 'Knowledge base entry added.' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

function deleteKBEntry(req, res) {
  try {
    const db = getDb();
    db.prepare('DELETE FROM knowledge_base WHERE id = ?').run(Number(req.params.id));
    return res.json({ message: 'Knowledge base entry deleted.' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

function submitFeedback(req, res) {
  try {
    const db = getDb();
    const { resource_id, booking_id = null, rating = 5, comment = '' } = req.body || {};
    if (!resource_id) return res.status(400).json({ error: 'Resource ID is required.' });
    db.prepare('INSERT INTO feedback (user_id, resource_id, booking_id, rating, comment) VALUES (?, ?, ?, ?, ?)').run(
      req.user.id,
      Number(resource_id),
      booking_id ? Number(booking_id) : null,
      Math.max(1, Math.min(5, Number(rating))),
      String(comment || '').trim()
    );
    return res.status(201).json({ message: 'Thank you for your feedback!' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

module.exports = { listUsers, updateUserRole, addKBEntry, deleteKBEntry, submitFeedback };
