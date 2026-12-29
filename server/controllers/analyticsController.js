const { getDb } = require('../database/db');

function getDashboard(req, res) {
  try {
    const db = getDb();
    const totalResources = db.prepare('SELECT COUNT(*) as c FROM resources').get().c;
    const availableResources = db.prepare("SELECT COUNT(*) as c FROM resources WHERE availability_status='available'").get().c;
    const occupiedResources = db.prepare("SELECT COUNT(*) as c FROM resources WHERE availability_status='occupied'").get().c;
    const maintenanceResources = db.prepare("SELECT COUNT(*) as c FROM resources WHERE availability_status='maintenance'").get().c;
    const totalBookings = db.prepare('SELECT COUNT(*) as c FROM bookings').get().c;
    const pendingBookings = db.prepare("SELECT COUNT(*) as c FROM bookings WHERE status='pending'").get().c;
    const avgUtilization = Math.round(db.prepare('SELECT AVG(utilization_score) as a FROM resources').get().a || 0);

    const utilizationByCategory = db.prepare(`
      SELECT category, COUNT(*) as count, ROUND(AVG(utilization_score), 1) as avg_utilization
      FROM resources
      GROUP BY category
      ORDER BY avg_utilization DESC
    `).all();

    const bookingsByStatus = db.prepare(`
      SELECT status, COUNT(*) as count
      FROM bookings
      GROUP BY status
    `).all();

    const topResources = db.prepare(`
      SELECT r.name, r.resource_code, r.category, r.utilization_score, COUNT(b.id) as bookings
      FROM resources r
      LEFT JOIN bookings b ON b.resource_id = r.id
      GROUP BY r.id
      ORDER BY bookings DESC, r.utilization_score DESC
      LIMIT 6
    `).all();

    const bookingTrends = db.prepare(`
      SELECT booking_date as date, COUNT(*) as bookings
      FROM bookings
      GROUP BY booking_date
      ORDER BY booking_date ASC
      LIMIT 10
    `).all();

    const upcomingBookings = db.prepare(`
      SELECT b.*, r.name AS resource_name, r.resource_code, bl.name AS building_name, u.name AS user_name
      FROM bookings b
      JOIN resources r ON r.id = b.resource_id
      JOIN campus_buildings bl ON bl.id = r.building_id
      JOIN users u ON u.id = b.user_id
      WHERE b.status IN ('approved', 'pending')
      ${req.user.role === 'admin' ? '' : 'AND b.user_id = ?'}
      ORDER BY b.booking_date ASC, b.start_time ASC
      LIMIT 6
    `).all(...(req.user.role === 'admin' ? [] : [req.user.id]));

    const recentNotifications = db.prepare(`
      SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 5
    `).all(req.user.id);

    const recommendedResources = db.prepare(`
      SELECT r.id, r.resource_code, r.name, r.category, r.capacity, r.utilization_score, b.name AS building_name
      FROM resources r
      JOIN campus_buildings b ON b.id = r.building_id
      WHERE r.availability_status = 'available'
      ORDER BY r.utilization_score ASC
      LIMIT 3
    `).all();

    return res.json({
      stats: {
        totalResources,
        availableResources,
        occupiedResources,
        maintenanceResources,
        totalBookings,
        pendingBookings,
        avgUtilization,
      },
      utilizationByCategory,
      bookingsByStatus,
      topResources,
      bookingTrends,
      upcomingBookings,
      recentNotifications,
      recommendedResources,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

function getAnalytics(req, res) {
  try {
    const db = getDb();
    const mostUtilized = db.prepare(`
      SELECT r.name, r.resource_code, r.category, r.utilization_score, COUNT(b.id) as booking_count
      FROM resources r
      LEFT JOIN bookings b ON b.resource_id = r.id
      GROUP BY r.id
      ORDER BY r.utilization_score DESC
      LIMIT 5
    `).all();

    const leastUtilized = db.prepare(`
      SELECT r.name, r.resource_code, r.category, r.utilization_score, COUNT(b.id) as booking_count
      FROM resources r
      LEFT JOIN bookings b ON b.resource_id = r.id
      GROUP BY r.id
      ORDER BY r.utilization_score ASC
      LIMIT 5
    `).all();

    const peakHours = db.prepare(`
      SELECT substr(start_time, 1, 2) || ':00' as hour, COUNT(*) as count
      FROM bookings
      GROUP BY hour
      ORDER BY hour ASC
    `).all();

    const demandByCategory = db.prepare(`
      SELECT r.category, COUNT(b.id) as bookings, SUM(b.participants) as total_participants
      FROM resources r
      LEFT JOIN bookings b ON b.resource_id = r.id
      GROUP BY r.category
      ORDER BY bookings DESC
    `).all();

    const cancellationStats = db.prepare(`
      SELECT status, COUNT(*) as count FROM bookings GROUP BY status
    `).all();

    const aiStats = {
      aiRecommendedCount: db.prepare('SELECT COUNT(*) as c FROM bookings WHERE ai_recommended=1').get().c,
      manualCount: db.prepare('SELECT COUNT(*) as c FROM bookings WHERE ai_recommended=0').get().c,
      avgFeedbackRating: Number((db.prepare('SELECT AVG(rating) as a FROM feedback').get().a || 0).toFixed(2)),
    };

    return res.json({
      mostUtilized,
      leastUtilized,
      peakHours,
      demandByCategory,
      cancellationStats,
      aiStats,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

module.exports = { getDashboard, getAnalytics };
