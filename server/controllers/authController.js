const bcrypt = require('bcryptjs');
const { getDb } = require('../database/db');
const { signToken } = require('../middleware/auth');

function makeInitials(name) {
  return String(name || 'U')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

function register(req, res) {
  try {
    const { name, email, password, role = 'student', department = 'Computer Science', phone = '' } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }
    // Self-registration allowed for student or faculty (admin stays controlled unless none exist)
    const safeRole = role === 'faculty' ? 'faculty' : 'student';
    const cleanEmail = String(email).trim().toLowerCase();

    const db = getDb();
    const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (exists) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const hash = bcrypt.hashSync(password, 10);
    const initials = makeInitials(name);
    const info = db
      .prepare('INSERT INTO users (name, email, password_hash, role, department, phone, avatar_initials) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(name.trim(), cleanEmail, hash, safeRole, department.trim(), phone.trim(), initials);

    const user = db
      .prepare('SELECT id, name, email, role, department, phone, avatar_initials, created_at FROM users WHERE id = ?')
      .get(Number(info.lastInsertRowid));

    db.prepare('INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)').run(
      user.id,
      'Welcome to CampusConnect AI!',
      `Your ${user.role} account is ready. Explore campus resources or ask the AI Assistant for smart recommendations.`,
      'success'
    );

    const token = signToken(user);
    return res.status(201).json({ token, user });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Registration failed.' });
  }
}

function login(req, res) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const db = getDb();
    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(String(email).trim().toLowerCase());
    if (!row || !bcrypt.compareSync(password, row.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const { password_hash, ...user } = row;
    const token = signToken(user);
    return res.json({ token, user });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Login failed.' });
  }
}

function getMe(req, res) {
  return res.json({ user: req.user });
}

function updateProfile(req, res) {
  try {
    const { name, department, phone } = req.body || {};
    const db = getDb();
    const newName = (name && name.trim()) || req.user.name;
    const newDept = department !== undefined ? String(department).trim() : req.user.department;
    const newPhone = phone !== undefined ? String(phone).trim() : req.user.phone;
    const initials = makeInitials(newName);

    db.prepare('UPDATE users SET name = ?, department = ?, phone = ?, avatar_initials = ? WHERE id = ?').run(
      newName,
      newDept,
      newPhone,
      initials,
      req.user.id
    );

    const updated = db
      .prepare('SELECT id, name, email, role, department, phone, avatar_initials, created_at FROM users WHERE id = ?')
      .get(req.user.id);
    return res.json({ user: updated, message: 'Profile updated successfully.' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to update profile.' });
  }
}

module.exports = { register, login, getMe, updateProfile };
