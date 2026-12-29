const express = require('express');
const router = express.Router();

const { authenticate, requireRole } = require('../middleware/auth');
const authCtrl = require('../controllers/authController');
const resCtrl = require('../controllers/resourceController');
const bookCtrl = require('../controllers/bookingController');
const aiCtrl = require('../controllers/aiController');
const analyticsCtrl = require('../controllers/analyticsController');
const notifCtrl = require('../controllers/notificationController');
const adminCtrl = require('../controllers/adminController');

// Health check
router.get('/health', (req, res) => res.json({ status: 'ok', service: 'CampusConnect AI API' }));

// Public Auth routes
router.post('/auth/register', authCtrl.register);
router.post('/auth/login', authCtrl.login);

// Protected Auth routes
router.get('/auth/me', authenticate, authCtrl.getMe);
router.put('/auth/profile', authenticate, authCtrl.updateProfile);

// Dashboard & Analytics
router.get('/dashboard', authenticate, analyticsCtrl.getDashboard);
router.get('/analytics', authenticate, requireRole('admin', 'faculty'), analyticsCtrl.getAnalytics);

// Resources
router.get('/resources/meta', authenticate, resCtrl.getResourceMeta);
router.get('/resources', authenticate, resCtrl.listResources);
router.get('/resources/:id', authenticate, resCtrl.getResourceDetail);
router.post('/resources', authenticate, requireRole('admin'), resCtrl.createResource);
router.put('/resources/:id', authenticate, requireRole('admin'), resCtrl.updateResource);
router.delete('/resources/:id', authenticate, requireRole('admin'), resCtrl.deleteResource);

// Bookings
router.get('/bookings', authenticate, bookCtrl.listBookings);
router.post('/bookings', authenticate, bookCtrl.createBooking);
router.patch('/bookings/:id/status', authenticate, bookCtrl.updateBookingStatus);

// Feedback
router.post('/feedback', authenticate, adminCtrl.submitFeedback);

// Notifications
router.get('/notifications', authenticate, notifCtrl.listNotifications);
router.patch('/notifications/read-all', authenticate, notifCtrl.markAllRead);
router.patch('/notifications/:id/read', authenticate, notifCtrl.markAsRead);

// AI Intelligent Agent & All 9 FAI Modules
router.get('/ai/agent-info', authenticate, aiCtrl.getAgentInfo);
router.post('/ai/recommend', authenticate, aiCtrl.recommend);
router.post('/ai/bfs', authenticate, aiCtrl.runBFS);
router.post('/ai/astar', authenticate, aiCtrl.runAStar);
router.post('/ai/csp', authenticate, aiCtrl.runCSP);
router.post('/ai/inference', authenticate, aiCtrl.runInference);
router.get('/ai/knowledge-base', authenticate, aiCtrl.getKnowledgeBase);
router.post('/ai/planning', authenticate, aiCtrl.runPlanning);
router.post('/ai/bayesian', authenticate, aiCtrl.runBayesian);
router.post('/ai/decision-tree', authenticate, aiCtrl.runDecisionTree);
router.post('/ai/learning-data', authenticate, aiCtrl.addLearningSample);
router.post('/ai/chat', authenticate, aiCtrl.chat);

// Admin panel routes
router.get('/admin/users', authenticate, requireRole('admin'), adminCtrl.listUsers);
router.patch('/admin/users/:id/role', authenticate, requireRole('admin'), adminCtrl.updateUserRole);
router.post('/admin/kb', authenticate, requireRole('admin'), adminCtrl.addKBEntry);
router.delete('/admin/kb/:id', authenticate, requireRole('admin'), adminCtrl.deleteKBEntry);

module.exports = router;
