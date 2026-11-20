// routes/uploadRoutes.js
// Mock file upload endpoint.

const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/upload.controller');
const { upload } = require('../middleware/multer.middleware');
const {
  authenticate,
  requireRole,
} = require('../middleware/auth.middleware');

// POST /api/uploads/image
router.post(
  '/image',
  authenticate,
  requireRole('AUTHOR', 'ADMIN'),
  upload.single('image'),
  uploadController.uploadImage,
);

module.exports = router;
