// routes/commentRoutes.js
const express = require('express');
const router = express.Router();
const commentController = require('../controllers/comment.controller');

router.get('/', commentController.listAll);
router.get('/post/:postId', commentController.listByPost);

router.post('/', commentController.create);
router.put('/:id', commentController.update);
router.delete('/:id', commentController.remove);
router.patch('/:id/status', commentController.setStatus);

module.exports = router;
