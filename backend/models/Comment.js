// models/Comment.js
// Persistent JSON file based Comment store
const fs = require('fs');
const path = require('path');

const DATA_FILE = path.resolve(__dirname, '..', 'data', 'comments.json');
const SEED_FILE = path.resolve(__dirname, '..', 'data', 'seedComments.js');

function loadComments() {
  if (!fs.existsSync(DATA_FILE)) {
    const seed = require(SEED_FILE);
    fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2));
  }
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(raw);
}

function saveComments(comments) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(comments, null, 2));
}

let comments = loadComments();

const Comment = {
  findAll() {
    return comments;
  },

  findById(id) {
    return comments.find(c => c.id === id) || null;
  },

  /**
   * Get comments for a specific post.
   * @param {string} postId
   * @param {boolean} includeAll - If true, return ALL comments (e.g., admin view). Otherwise only approved.
   */
  findByPost(postId, includeAll = false) {
    return comments.filter(c => {
      if (c.postId !== postId) return false;
      if (includeAll) return true;
      return c.status === 'approved' && c.isApproved;
    });
  },

  create({ postId, userId, parentId, body }) {
    if (!body || !body.trim()) {
      throw new Error('Comment body cannot be empty');
    }
    const now = new Date().toISOString();
    const newComment = {
      id: `comm-${Date.now()}`,
      postId,
      userId,
      parentId: parentId || null,
      body: body.trim(),
      isApproved: true,
      status: 'approved',
      createdAt: now,
      updatedAt: now,
    };
    comments.push(newComment);
    saveComments(comments);
    return newComment;
  },

  update(id, newBody) {
    const idx = comments.findIndex(c => c.id === id);
    if (idx === -1) return null;
    comments[idx].body = newBody.trim();
    comments[idx].updatedAt = new Date().toISOString();
    saveComments(comments);
    return comments[idx];
  },

  delete(id) {
    const before = comments.length;
    // Remove the comment and any child replies
    comments = comments.filter(c => c.id !== id && c.parentId !== id);
    const removed = comments.length < before;
    if (removed) saveComments(comments);
    return removed;
  },

  /** Remove all comments belonging to a post (called when a post is deleted) */
  deleteByPost(postId) {
    comments = comments.filter(c => c.postId !== postId);
    saveComments(comments);
  },

  setStatus(id, status) {
    const valid = ['approved', 'pending', 'hidden'];
    if (!valid.includes(status)) {
      throw new Error('Invalid comment status');
    }
    const idx = comments.findIndex(c => c.id === id);
    if (idx === -1) return null;
    comments[idx].status = status;
    comments[idx].isApproved = status === 'approved';
    comments[idx].updatedAt = new Date().toISOString();
    saveComments(comments);
    return comments[idx];
  },

  reset() {
    const seed = require(SEED_FILE);
    comments = JSON.parse(JSON.stringify(seed));
    saveComments(comments);
  },
};

module.exports = Comment;
