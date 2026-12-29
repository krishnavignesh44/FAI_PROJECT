const { getDb, getAllEnrichedResources, getEnrichedResourceById } = require('../database/db');
const { evaluateResourceConstraints, timeToMinutes } = require('../ai/module4_csp');

function listBookings(req, res) {
  try {
    const db = getDb();
    const { status, scope } = req.query;
    let sql = `
      SELECT b.*, r.name AS resource_name, r.resource_code, r.category,
             r.capacity AS resource_capacity, bl.name AS building_name,
             u.name AS user_name, u.email AS user_email, u.role AS user_role
      FROM bookings b
      JOIN resources r ON r.id = b.resource_id
      JOIN campus_buildings bl ON bl.id = r.building_id
      JOIN users u ON u.id = b.user_id
      WHERE 1=1
    `;
    const params = [];

    if (req.user.role !== 'admin' || scope === 'mine') {
      sql += ' AND b.user_id = ?';
      params.push(req.user.id);
    }
    if (status && status !== 'all') {
      sql += ' AND b.status = ?';
      params.push(status);
    }
    sql += ' ORDER BY b.booking_date DESC, b.start_time DESC, b.id DESC';

    const bookings = db.prepare(sql).all(...params);
    return res.json({ bookings });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

function createBooking(req, res) {
  try {
    const db = getDb();
    const {
      resource_id,
      booking_date,
      start_time,
      end_time,
      purpose,
      participants = 1,
      ai_recommended = 0,
    } = req.body || {};

    if (!resource_id || !booking_date || !start_time || !end_time || !purpose) {
      return res.status(400).json({ error: 'All booking fields (resource, date, start/end time, purpose) are required.' });
    }

    // Validate date format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(booking_date)) {
      return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD.' });
    }

    // Validate time range
    if (timeToMinutes(start_time) >= timeToMinutes(end_time)) {
      return res.status(400).json({ error: 'Invalid time range: end time must be after start time.' });
    }

    const numParticipants = Number(participants);
    if (Number.isNaN(numParticipants) || numParticipants < 1) {
      return res.status(400).json({ error: 'Participants must be a positive number.' });
    }

    const resource = getEnrichedResourceById(db, Number(resource_id));
    if (!resource) return res.status(404).json({ error: 'Selected resource does not exist.' });

    const existingBookings = db.prepare('SELECT * FROM bookings').all();
    const evaluation = evaluateResourceConstraints(
      resource,
      {
        booking_date,
        start_time,
        end_time,
        participants: numParticipants,
        required_facilities: [],
      },
      existingBookings
    );

    if (!evaluation.satisfied) {
      // Find conflict-free alternatives to help user immediately
      const allResources = getAllEnrichedResources(db);
      const alternatives = allResources
        .filter((r) => r.id !== resource.id && r.category === resource.category)
        .filter((r) =>
          evaluateResourceConstraints(
            r,
            { booking_date, start_time, end_time, participants: numParticipants, required_facilities: [] },
            existingBookings
          ).satisfied
        )
        .slice(0, 3);

      // Notify user about rejection & alternatives
      db.prepare('INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)').run(
        req.user.id,
        'Booking Conflict Detected',
        `Request for ${resource.name} on ${booking_date} (${start_time}–${end_time}) was blocked: ${evaluation.violations[0]}.`,
        'warning'
      );

      return res.status(409).json({
        error: `Booking rejected: ${evaluation.violations.join('; ')}.`,
        violations: evaluation.violations,
        checks: evaluation.checks,
        alternatives,
      });
    }

    // Faculty & admin auto-approved; student bookings start as pending (or approved if admin)
    const initialStatus = req.user.role === 'student' ? 'pending' : 'approved';
    const info = db
      .prepare(`
        INSERT INTO bookings (user_id, resource_id, booking_date, start_time, end_time, purpose, participants, status, ai_recommended)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        req.user.id,
        resource.id,
        booking_date,
        start_time,
        end_time,
        purpose.trim(),
        numParticipants,
        initialStatus,
        ai_recommended ? 1 : 0
      );

    const newBooking = db
      .prepare(`
        SELECT b.*, r.name AS resource_name, r.resource_code
        FROM bookings b JOIN resources r ON r.id = b.resource_id
        WHERE b.id = ?
      `)
      .get(Number(info.lastInsertRowid));

    db.prepare('INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)').run(
      req.user.id,
      initialStatus === 'approved' ? 'Booking Confirmed' : 'Booking Submitted',
      `Your booking for ${resource.name} on ${booking_date} (${start_time}–${end_time}) is ${initialStatus}.`,
      initialStatus === 'approved' ? 'success' : 'info'
    );

    return res.status(201).json({
      booking: newBooking,
      message:
        initialStatus === 'approved'
          ? 'Booking confirmed successfully! Zero conflicts detected.'
          : 'Booking request submitted for administrator approval.',
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

function updateBookingStatus(req, res) {
  try {
    const db = getDb();
    const id = Number(req.params.id);
    const { status, rejection_reason = '' } = req.body || {};

    const booking = db
      .prepare(`
        SELECT b.*, r.name AS resource_name
        FROM bookings b JOIN resources r ON r.id = b.resource_id
        WHERE b.id = ?
      `)
      .get(id);
    if (!booking) return res.status(404).json({ error: 'Booking not found.' });

    // Only admin can approve/reject; owners can cancel their own bookings
    if (status === 'cancelled') {
      if (booking.user_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'You can only cancel your own bookings.' });
      }
    } else if (['approved', 'rejected'].includes(status)) {
      if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Only administrators can approve or reject bookings.' });
      }
    } else {
      return res.status(400).json({ error: 'Invalid booking status.' });
    }

    db.prepare('UPDATE bookings SET status = ?, rejection_reason = ? WHERE id = ?').run(
      status,
      rejection_reason,
      id
    );

    const notifType = status === 'approved' ? 'success' : status === 'rejected' ? 'error' : 'info';
    db.prepare('INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)').run(
      booking.user_id,
      `Booking ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      `Your booking for ${booking.resource_name} (${booking.booking_date}, ${booking.start_time}–${booking.end_time}) is now ${status}.${rejection_reason ? ` Reason: ${rejection_reason}` : ''}`,
      notifType
    );

    return res.json({ message: `Booking marked as ${status}.` });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

module.exports = { listBookings, createBooking, updateBookingStatus };
