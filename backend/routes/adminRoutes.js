// routes/adminRoutes.js
// Admin-only endpoints: site settings, dashboard stats, data reset.

const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');

// GET  /api/admin/settings       → retrieve site settings
// PUT  /api/admin/settings       → update site settings
// GET  /api/admin/stats          → quick dashboard summary
// POST /api/admin/reset          → reset in-memory data to seed defaults

router.get('/settings', adminController.getSettings);
router.put('/settings', adminController.updateSettings);
router.get('/stats', adminController.getStats);
router.post('/reset', adminController.resetData);

module.exports = router;
