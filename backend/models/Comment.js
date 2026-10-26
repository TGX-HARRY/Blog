// models/Comment.js
// In-memory Comment model.
// TODO: Replace with Mongoose/Sequelize when connecting a real database.

const SEED_COMMENTS = require('../data/seedComments');

let comments = JSON.parse(JSON.stringify(SEED_COMMENTS));

const Comment = {
  findAll() {
    return comments;
  },

  findById(id) {
    return comments.find((c) => c.id === id) || null;
  },

  /**
   * Get comments for a specific post.
   * @param {string} postId
   * @param {boolean} includeAll - If true, return ALL comments (for admin). Otherwise only approved.
   */
  findByPost(postId, includeAll = false) {
    return comments.filter((c) => {
      if (c.postId !== postId) return false;
      if (includeAll) return true;
      return c.status === 'approved' && c.isApproved;
    });
  },

  create(data) {
    const now = new Date().toISOString();

    const newComment = {
      id: `comm-${Date.now()}`,
      postId: data.postId,
      userId: data.userId,
      parentId: data.parentId || null,
      body: data.body.trim(),
      isApproved: true,  // auto-approve in mock mode
      status: 'approved',
      createdAt: now,
      updatedAt: now,
    };

    comments.push(newComment);
    return newComment;
  },

  update(id, newBody) {
    const index = comments.findIndex((c) => c.id === id);
    if (index === -1) return null;

    comments[index].body = newBody.trim();
    comments[index].updatedAt = new Date().toISOString();
    return comments[index];
  },

  delete(id) {
    // Also remove child replies (parentId === id)
    const before = comments.length;
    comments = comments.filter((c) => c.id !== id && c.parentId !== id);
    return comments.length < before;
  },

  /** Remove all comments belonging to a post (called when a post is deleted) */
  deleteByPost(postId) {
    comments = comments.filter((c) => c.postId !== postId);
  },

  setStatus(id, status) {
    const index = comments.findIndex((c) => c.id === id);
    if (index === -1) return null;

    comments[index].status = status;
    comments[index].isApproved = status === 'approved';
    comments[index].updatedAt = new Date().toISOString();
    return comments[index];
  },

  reset() {
    comments = JSON.parse(JSON.stringify(SEED_COMMENTS));
  },
};

module.exports = Comment;
