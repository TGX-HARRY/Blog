// routes/postRoutes.js
const express = require('express');
const router = express.Router();
const postController = require('../controllers/post.controller');

// --- Specific named routes MUST come before parameterized routes ---

router.get('/published', postController.listPublished);
router.get('/featured', postController.listFeatured);
router.get('/categories', postController.getCategories);
router.get('/tags', postController.getTags);
router.get('/slug/:slug', postController.getBySlug);

// --- Standard CRUD ---

router.get('/', postController.list);
router.get('/:id', postController.getById);
router.get('/:id/related', postController.getRelated);

router.post('/', postController.create);
router.put('/:id', postController.update);
router.delete('/:id', postController.remove);

// --- Actions ---

router.post('/:id/like', postController.toggleLike);
router.post('/:id/bookmark', postController.toggleBookmark);
router.post('/:id/view', postController.incrementViews);
router.patch('/:id/featured', postController.setFeatured);
router.patch('/:id/status', postController.setStatus);

module.exports = router;
