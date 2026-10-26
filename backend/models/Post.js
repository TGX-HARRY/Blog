// models/Post.js
// In-memory Post model.
// TODO: Replace with Mongoose/Sequelize when connecting a real database.

const SEED_POSTS = require('../data/seedPosts');
const slugify = require('../utils/slugify');

let posts = JSON.parse(JSON.stringify(SEED_POSTS));

const Post = {
  findAll() {
    return posts;
  },

  findPublished() {
    return posts.filter((p) => p.status === 'published');
  },

  findById(id) {
    return posts.find((p) => p.id === id) || null;
  },

  findBySlug(slug) {
    return posts.find((p) => p.slug === slug) || null;
  },

  create(data) {
    const now = new Date().toISOString();

    // Generate a unique slug
    let slug = data.slug ? slugify(data.slug) : slugify(data.title);
    let counter = 1;
    while (posts.some((p) => p.slug === slug)) {
      slug = `${slugify(data.title)}-${counter}`;
      counter++;
    }

    const newPost = {
      id: `post-${Date.now()}`,
      authorId: data.authorId,
      title: data.title.trim(),
      slug,
      content: data.content,
      excerpt: (data.excerpt || '').trim(),
      coverUrl: data.coverUrl || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80',
      categories: data.categories || ['Technology'],
      tags: data.tags || [],
      status: data.status || 'draft',
      publishedAt: data.status === 'published' ? (data.publishedAt || now) : null,
      scheduledAt: data.status === 'scheduled' ? data.scheduledAt : null,
      views: 0,
      likes: [],
      bookmarks: [],
      featured: Boolean(data.featured),
      seoTitle: data.seoTitle || data.title,
      seoDescription: data.seoDescription || data.excerpt || '',
      createdAt: now,
      updatedAt: now,
    };

    posts.unshift(newPost); // newest first
    return newPost;
  },

  update(id, updates) {
    const index = posts.findIndex((p) => p.id === id);
    if (index === -1) return null;

    const existing = posts[index];
    const now = new Date().toISOString();

    // Handle slug regeneration when title changes
    let finalSlug = existing.slug;
    if (updates.slug && updates.slug !== existing.slug) {
      finalSlug = slugify(updates.slug);
    } else if (updates.title && !updates.slug && updates.title !== existing.title) {
      finalSlug = slugify(updates.title);
    }

    posts[index] = {
      ...existing,
      ...updates,
      slug: finalSlug,
      updatedAt: now,
      publishedAt:
        updates.status === 'published' && !existing.publishedAt
          ? now
          : (updates.publishedAt || existing.publishedAt),
    };

    return posts[index];
  },

  delete(id) {
    const index = posts.findIndex((p) => p.id === id);
    if (index === -1) return false;

    posts.splice(index, 1);
    return true;
  },

  reset() {
    posts = JSON.parse(JSON.stringify(SEED_POSTS));
  },
};

module.exports = Post;
