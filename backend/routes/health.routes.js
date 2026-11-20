// routes/healthRoutes.js
// Basic health-check endpoint for uptime monitoring.

const express = require('express');
const router = express.Router();

// GET /api/health
router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
