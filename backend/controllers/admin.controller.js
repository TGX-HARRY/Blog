// controllers/admin.controller.js
// Handles admin-level operations: site settings, dashboard stats, data reset.

const adminService = require('../services/adminService');

// GET /api/admin/settings
exports.getSettings = (_req, res) => {
  const settings = adminService.getSettings();
  res.json(settings);
};

// PUT /api/admin/settings
exports.updateSettings = (req, res) => {
  const updated = adminService.updateSettings(req.body);
  res.json(updated);
};

// GET /api/admin/stats
exports.getStats = (_req, res) => {
  const stats = adminService.getDashboardStats();
  res.json(stats);
};

// POST /api/admin/reset
exports.resetData = (_req, res) => {
  adminService.resetAll();
  res.json({ message: 'All data reset to seed defaults.' });
};
