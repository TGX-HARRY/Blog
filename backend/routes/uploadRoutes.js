// routes/uploadRoutes.js
// Mock file upload endpoint.

const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/upload.controller');

// POST /api/uploads/image
router.post('/image', uploadController.uploadImage);

module.exports = router;
