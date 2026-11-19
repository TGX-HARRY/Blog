// models/Post.js
// Persistent JSON file based Post store
const fs = require('fs');
const path = require('path');
const slugify = require('../utils/slugify');


const DATA_FILE = path.resolve(__dirname, '..', 'data', 'posts.json');
const SEED_FILE = path.resolve(__dirname, '..', 'data', 'seedPosts.js');

function loadPosts() {
  if (!fs.existsSync(DATA_FILE)) {
    const seed = require(SEED_FILE);
    fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2));
  }
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(raw);
}

function savePosts(posts) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(posts, null, 2));
}

let posts = loadPosts();

const Post = {
  findAll() { return posts; },

  findPublished() { return posts.filter(p => p.status === 'published'); },

  findById(id) { return posts.find(p => p.id === id) || null; },

  findBySlug(slug) { return posts.find(p => p.slug === slug) || null; },

  create(data) {
    const now = new Date().toISOString();
    let slug = data.slug ? slugify(data.slug) : slugify(data.title);
    let counter = 1;
    while (posts.some(p => p.slug === slug)) {
      slug = `${slugify(data.title)}-${counter}`;
      counter++;
    }
    const newPost = {
      id: `post-${Date.now()}`,
      authorId: data.authorId,
      title: data.title?.trim() || 'Untitled',
      slug,
      content: data.content || '',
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
    posts.unshift(newPost);
    savePosts(posts);
    return newPost;
  },

  update(id, updates) {
    const idx = posts.findIndex(p => p.id === id);
    if (idx === -1) return null;
    const existing = posts[idx];
    const now = new Date().toISOString();
    let finalSlug = existing.slug;
    if (updates.slug && updates.slug !== existing.slug) {
      finalSlug = slugify(updates.slug);
    } else if (updates.title && !updates.slug && updates.title !== existing.title) {
      finalSlug = slugify(updates.title);
    }
    posts[idx] = {
      ...existing,
      ...updates,
      slug: finalSlug,
      updatedAt: now,
      publishedAt: updates.status === 'published' && !existing.publishedAt ? now : (updates.publishedAt || existing.publishedAt),
    };
    savePosts(posts);
    return posts[idx];
  },

  delete(id) {
    const before = posts.length;
    posts = posts.filter(p => p.id !== id);
    const removed = posts.length < before;
    if (removed) savePosts(posts);
    return removed;
  },

  reset() {
    const seed = require(SEED_FILE);
    posts = JSON.parse(JSON.stringify(seed));
    savePosts(posts);
  },
};

module.exports = Post;
