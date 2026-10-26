// controllers/comment.controller.js
// Handles HTTP request/response for Comment routes.

const commentService = require('../services/commentService');

// GET /api/comments
exports.listAll = (_req, res, next) => {
  try {
    const comments = commentService.getAll();
    res.json(comments);
  } catch (err) {
    next(err);
  }
};

// GET /api/comments/post/:postId
exports.listByPost = (req, res, next) => {
  try {
    const includeAll = req.query.includeAll === 'true';
    const comments = commentService.getByPost(req.params.postId, includeAll);
    res.json(comments);
  } catch (err) {
    next(err);
  }
};

// POST /api/comments
exports.create = (req, res, next) => {
  try {
    const comment = commentService.create(req.body);
    res.status(201).json(comment);
  } catch (err) {
    err.statusCode = 400;
    next(err);
  }
};

// PUT /api/comments/:id
exports.update = (req, res, next) => {
  try {
    const { body: newBody, userId } = req.body;
    const comment = commentService.update(req.params.id, newBody, userId);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    res.json(comment);
  } catch (err) {
    err.statusCode = 403;
    next(err);
  }
};

// DELETE /api/comments/:id
exports.remove = (req, res, next) => {
  try {
    const { userId, userRole } = req.body;
    commentService.delete(req.params.id, userId, userRole);
    res.json({ message: 'Comment deleted successfully' });
  } catch (err) {
    err.statusCode = 403;
    next(err);
  }
};

// PATCH /api/comments/:id/status
exports.setStatus = (req, res, next) => {
  try {
    const comment = commentService.setStatus(req.params.id, req.body.status);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    res.json(comment);
  } catch (err) {
    err.statusCode = 400;
    next(err);
  }
};
