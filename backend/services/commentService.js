// services/commentService.js
// Business logic for Comment operations.

const Comment = require('../models/Comment');
const User = require('../models/User');

const commentService = {
  getAll() {
    return Comment.findAll();
  },

  getByPost(postId, includeAll = false) {
    return Comment.findByPost(postId, includeAll);
  },

  create({ postId, userId, parentId, body }) {
    if (!body || !body.trim()) {
      throw new Error('Comment body cannot be empty');
    }
    return Comment.create({ postId, userId, parentId, body });
  },

  update(commentId, newBody, currentUserId) {
    const comment = Comment.findById(commentId);
    if (!comment) throw new Error('Comment not found');

    if (comment.userId !== currentUserId) {
      throw new Error('You can only edit your own comments');
    }

    return Comment.update(commentId, newBody);
  },

  delete(commentId, currentUserId, currentUserRole) {
    const comment = Comment.findById(commentId);
    if (!comment) throw new Error('Comment not found');

    const isOwner = comment.userId === currentUserId;
    const isStaff = currentUserRole === 'admin' || currentUserRole === 'author';

    if (!isOwner && !isStaff) {
      throw new Error('Not authorized to delete this comment');
    }

    return Comment.delete(commentId);
  },

  setStatus(commentId, status) {
    const validStatuses = ['approved', 'pending', 'hidden'];
    if (!validStatuses.includes(status)) {
      throw new Error('Invalid comment status');
    }
    return Comment.setStatus(commentId, status);
  },
};

module.exports = commentService;
