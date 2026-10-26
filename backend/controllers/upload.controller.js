// controllers/upload.controller.js
// Mock file upload handler.
// TODO: Replace with Cloudinary / S3 integration in production.

// POST /api/uploads/image
exports.uploadImage = (_req, res) => {
  // In production: parse multipart form-data and upload to cloud storage.
  // For now, return a placeholder so the frontend has something to render.
  const mockUrl =
    'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80';

  res.json({
    url: mockUrl,
    message: 'Mock upload successful. Replace with real cloud storage later.',
  });
};
