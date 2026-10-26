// services/adminService.js
// Business logic for admin-level operations.

const Post = require('../models/Post');
const Comment = require('../models/Comment');
const User = require('../models/User');
const config = require('../config');

// In-memory settings store (resets on server restart)
let siteSettings = { ...config.SITE_DEFAULTS };

const adminService = {
  /** Get current site-wide settings */
  getSettings() {
    return { ...siteSettings };
  },

  /** Merge partial updates into site settings */
  updateSettings(updates) {
    siteSettings = { ...siteSettings, ...updates };
    return { ...siteSettings };
  },

  /** Calculate quick summary stats for the admin dashboard */
  getDashboardStats() {
    const posts = Post.findAll();
    const comments = Comment.findAll();
    const users = User.findAll();

    const published = posts.filter((p) => p.status === 'published');
    const drafts = posts.filter((p) => p.status === 'draft');
    const scheduled = posts.filter((p) => p.status === 'scheduled');
    const totalViews = published.reduce((sum, p) => sum + (p.views || 0), 0);
    const totalLikes = published.reduce((sum, p) => sum + (p.likes?.length || 0), 0);
    const pendingComments = comments.filter((c) => c.status === 'pending');

    return {
      posts: {
        total: posts.length,
        published: published.length,
        drafts: drafts.length,
        scheduled: scheduled.length,
      },
      comments: {
        total: comments.length,
        approved: comments.filter((c) => c.status === 'approved').length,
        pending: pendingComments.length,
        hidden: comments.filter((c) => c.status === 'hidden').length,
      },
      users: {
        total: users.length,
        active: users.filter((u) => u.status === 'active').length,
        inactive: users.filter((u) => u.status === 'inactive').length,
      },
      engagement: {
        totalViews,
        totalLikes,
      },
    };
  },

  /** Reset every in-memory store back to seed data */
  resetAll() {
    Post.reset();
    Comment.reset();
    User.reset();
    siteSettings = { ...config.SITE_DEFAULTS };
  },
};

module.exports = adminService;
