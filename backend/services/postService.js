// services/postService.js
// Business logic for Post operations.
// Controllers call these functions — they never touch the Model directly.

const Post = require('../models/Post');
const Comment = require('../models/Comment');
const config = require('../config');

const postService = {
  /** List posts with optional pagination, filtering, and search */
  getAll({ page = 1, category, tag, search, status }) {
    let results = Post.findAll();

    // Filter by status if provided; otherwise default to all
    if (status) {
      results = results.filter((p) => p.status === status);
    }

    if (category) {
      results = results.filter((p) => p.categories.includes(category));
    }

    if (tag) {
      results = results.filter((p) => p.tags.includes(tag));
    }

    if (search) {
      const term = search.toLowerCase();
      results = results.filter(
        (p) =>
          p.title.toLowerCase().includes(term) ||
          p.content.toLowerCase().includes(term)
      );
    }

    // Paginate
    const pageSize = config.POSTS_PER_PAGE;
    const total = results.length;
    const start = (page - 1) * pageSize;
    const paged = results.slice(start, start + pageSize);

    return { page: Number(page), total, pageSize, posts: paged };
  },

  /** Only published posts */
  getPublished() {
    return Post.findPublished();
  },

  getBySlug(slug) {
    return Post.findBySlug(slug);
  },

  getById(id) {
    return Post.findById(id);
  },

  create(data) {
    return Post.create(data);
  },

  update(id, updates) {
    return Post.update(id, updates);
  },

  /** Deletes a post and its associated comments */
  delete(id) {
    const deleted = Post.delete(id);
    if (deleted) {
      Comment.deleteByPost(id);
    }
    return deleted;
  },

  /** Toggle a like on/off for a user */
  toggleLike(postId, userId) {
    const post = Post.findById(postId);
    if (!post) return null;

    const likes = Array.isArray(post.likes) ? [...post.likes] : [];
    const idx = likes.indexOf(userId);

    if (idx === -1) {
      likes.push(userId);
    } else {
      likes.splice(idx, 1);
    }

    Post.update(postId, { likes });
    return { liked: idx === -1, count: likes.length };
  },

  /** Toggle a bookmark on/off for a user */
  toggleBookmark(postId, userId) {
    const post = Post.findById(postId);
    if (!post) return null;

    const bookmarks = Array.isArray(post.bookmarks) ? [...post.bookmarks] : [];
    const idx = bookmarks.indexOf(userId);

    if (idx === -1) {
      bookmarks.push(userId);
    } else {
      bookmarks.splice(idx, 1);
    }

    Post.update(postId, { bookmarks });
    return { bookmarked: idx === -1, count: bookmarks.length };
  },

  /** Bump the view counter by 1 */
  incrementViews(postId) {
    const post = Post.findById(postId);
    if (!post) return null;

    Post.update(postId, { views: (post.views || 0) + 1 });
    return Post.findById(postId);
  },

  /** Return featured published posts (fallback: first 2 published) */
  getFeatured() {
    const published = Post.findPublished();
    const featured = published.filter((p) => p.featured);
    return featured.length > 0 ? featured : published.slice(0, 2);
  },

  /** Find related posts by shared categories & tags */
  getRelated(currentPostId, categories = [], tags = [], limit = config.RELATED_POSTS_LIMIT) {
    const published = Post.findPublished();

    return published
      .filter((p) => p.id !== currentPostId)
      .map((p) => {
        let score = 0;
        (p.categories || []).forEach((c) => {
          if (categories.includes(c)) score += 3;
        });
        (p.tags || []).forEach((t) => {
          if (tags.includes(t)) score += 2;
        });
        return { post: p, score };
      })
      .sort((a, b) => b.score - a.score || b.post.views - a.post.views)
      .slice(0, limit)
      .map((item) => item.post);
  },

  /** Aggregate category names with their post counts */
  getCategoriesWithCount() {
    const published = Post.findPublished();
    const counts = {};

    published.forEach((p) => {
      (p.categories || []).forEach((cat) => {
        counts[cat] = (counts[cat] || 0) + 1;
      });
    });

    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  },

  /** Aggregate tag names with their post counts, sorted descending */
  getTagsWithCount() {
    const published = Post.findPublished();
    const counts = {};

    published.forEach((p) => {
      (p.tags || []).forEach((tag) => {
        counts[tag] = (counts[tag] || 0) + 1;
      });
    });

    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  },
};

module.exports = postService;
