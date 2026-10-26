// controllers/post.controller.js
// Handles HTTP request/response for Post routes.
// All business logic lives in services/postService.js.

const postService = require('../services/postService');

// GET /api/posts
exports.list = (req, res, next) => {
  try {
    const { page, category, tag, search, status } = req.query;
    const result = postService.getAll({ page, category, tag, search, status });
    res.json(result);
  } catch (err) {
    next(err);
  }
};

// GET /api/posts/published
exports.listPublished = (_req, res, next) => {
  try {
    const posts = postService.getPublished();
    res.json(posts);
  } catch (err) {
    next(err);
  }
};

// GET /api/posts/featured
exports.listFeatured = (_req, res, next) => {
  try {
    const posts = postService.getFeatured();
    res.json(posts);
  } catch (err) {
    next(err);
  }
};

// GET /api/posts/categories
exports.getCategories = (_req, res, next) => {
  try {
    const categories = postService.getCategoriesWithCount();
    res.json(categories);
  } catch (err) {
    next(err);
  }
};

// GET /api/posts/tags
exports.getTags = (_req, res, next) => {
  try {
    const tags = postService.getTagsWithCount();
    res.json(tags);
  } catch (err) {
    next(err);
  }
};

// GET /api/posts/slug/:slug
exports.getBySlug = (req, res, next) => {
  try {
    const post = postService.getBySlug(req.params.slug);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json(post);
  } catch (err) {
    next(err);
  }
};

// GET /api/posts/:id
exports.getById = (req, res, next) => {
  try {
    const post = postService.getById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json(post);
  } catch (err) {
    next(err);
  }
};

// GET /api/posts/:id/related
exports.getRelated = (req, res, next) => {
  try {
    const post = postService.getById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const limit = parseInt(req.query.limit) || 3;
    const related = postService.getRelated(post.id, post.categories, post.tags, limit);
    res.json(related);
  } catch (err) {
    next(err);
  }
};

// POST /api/posts
exports.create = (req, res, next) => {
  try {
    const newPost = postService.create(req.body);
    res.status(201).json(newPost);
  } catch (err) {
    next(err);
  }
};

// PUT /api/posts/:id
exports.update = (req, res, next) => {
  try {
    const updated = postService.update(req.params.id, req.body);
    if (!updated) return res.status(404).json({ message: 'Post not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/posts/:id
exports.remove = (req, res, next) => {
  try {
    const deleted = postService.delete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Post not found' });
    res.json({ message: 'Post deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// POST /api/posts/:id/like
exports.toggleLike = (req, res, next) => {
  try {
    const { userId } = req.body;
    const result = postService.toggleLike(req.params.id, userId);
    if (!result) return res.status(404).json({ message: 'Post not found' });
    res.json(result);
  } catch (err) {
    next(err);
  }
};

// POST /api/posts/:id/bookmark
exports.toggleBookmark = (req, res, next) => {
  try {
    const { userId } = req.body;
    const result = postService.toggleBookmark(req.params.id, userId);
    if (!result) return res.status(404).json({ message: 'Post not found' });
    res.json(result);
  } catch (err) {
    next(err);
  }
};

// POST /api/posts/:id/view
exports.incrementViews = (req, res, next) => {
  try {
    const post = postService.incrementViews(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json({ views: post.views });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/posts/:id/featured
exports.setFeatured = (req, res, next) => {
  try {
    const updated = postService.update(req.params.id, {
      featured: Boolean(req.body.featured),
    });
    if (!updated) return res.status(404).json({ message: 'Post not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/posts/:id/status
exports.setStatus = (req, res, next) => {
  try {
    const updated = postService.update(req.params.id, { status: req.body.status });
    if (!updated) return res.status(404).json({ message: 'Post not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
};
