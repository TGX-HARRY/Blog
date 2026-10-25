import { storageService } from './storageService';
import { slugify } from '../utils/slugify';

export const postService = {
  getAllPosts() {
    return storageService.get(storageService.KEYS.POSTS) || [];
  },

  getPublishedPosts() {
    const all = this.getAllPosts();
    return all.filter((p) => p.status === 'published');
  },

  getPostBySlug(slug) {
    const all = this.getAllPosts();
    return all.find((p) => p.slug === slug) || null;
  },

  getPostById(id) {
    const all = this.getAllPosts();
    return all.find((p) => p.id === id) || null;
  },

  createPost(data) {
    const posts = this.getAllPosts();
    const newSlug = data.slug ? slugify(data.slug) : slugify(data.title);
    
    // Ensure slug uniqueness
    let finalSlug = newSlug;
    let counter = 1;
    while (posts.some((p) => p.slug === finalSlug)) {
      finalSlug = `${newSlug}-${counter}`;
      counter++;
    }

    const now = new Date().toISOString();
    const newPost = {
      id: `post-${Date.now()}`,
      authorId: data.authorId,
      title: data.title.trim(),
      slug: finalSlug,
      content: data.content,
      excerpt: data.excerpt.trim(),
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
      seoDescription: data.seoDescription || data.excerpt,
      createdAt: now,
      updatedAt: now,
    };

    posts.unshift(newPost);
    storageService.set(storageService.KEYS.POSTS, posts);
    return newPost;
  },

  updatePost(id, updates) {
    const posts = this.getAllPosts();
    const index = posts.findIndex((p) => p.id === id);
    if (index === -1) throw new Error('Post not found');

    const existing = posts[index];
    const now = new Date().toISOString();

    let finalSlug = existing.slug;
    if (updates.slug && updates.slug !== existing.slug) {
      finalSlug = slugify(updates.slug);
    } else if (updates.title && !updates.slug && updates.title !== existing.title) {
      finalSlug = slugify(updates.title);
    }

    const updatedPost = {
      ...existing,
      ...updates,
      slug: finalSlug,
      updatedAt: now,
      publishedAt: updates.status === 'published' && !existing.publishedAt ? now : (updates.publishedAt || existing.publishedAt),
    };

    posts[index] = updatedPost;
    storageService.set(storageService.KEYS.POSTS, posts);
    return updatedPost;
  },

  deletePost(id) {
    const posts = this.getAllPosts();
    const filtered = posts.filter((p) => p.id !== id);
    storageService.set(storageService.KEYS.POSTS, filtered);

    // Also remove comments associated with this post
    const comments = storageService.get(storageService.KEYS.COMMENTS) || [];
    const remainingComments = comments.filter((c) => c.postId !== id);
    storageService.set(storageService.KEYS.COMMENTS, remainingComments);

    return true;
  },

  toggleLike(postId, userId) {
    const posts = this.getAllPosts();
    const index = posts.findIndex((p) => p.id === postId);
    if (index === -1) return null;

    const post = posts[index];
    const likes = Array.isArray(post.likes) ? [...post.likes] : [];
    const userIndex = likes.indexOf(userId);

    if (userIndex === -1) {
      likes.push(userId);
    } else {
      likes.splice(userIndex, 1);
    }

    post.likes = likes;
    posts[index] = post;
    storageService.set(storageService.KEYS.POSTS, posts);
    return { liked: userIndex === -1, count: likes.length };
  },

  toggleBookmark(postId, userId) {
    const posts = this.getAllPosts();
    const index = posts.findIndex((p) => p.id === postId);
    if (index === -1) return null;

    const post = posts[index];
    const bookmarks = Array.isArray(post.bookmarks) ? [...post.bookmarks] : [];
    const userIndex = bookmarks.indexOf(userId);

    if (userIndex === -1) {
      bookmarks.push(userId);
    } else {
      bookmarks.splice(userIndex, 1);
    }

    post.bookmarks = bookmarks;
    posts[index] = post;
    storageService.set(storageService.KEYS.POSTS, posts);
    return { bookmarked: userIndex === -1, count: bookmarks.length };
  },

  incrementViewCount(postId) {
    const posts = this.getAllPosts();
    const index = posts.findIndex((p) => p.id === postId);
    if (index === -1) return;

    posts[index].views = (posts[index].views || 0) + 1;
    storageService.set(storageService.KEYS.POSTS, posts);
  },

  getFeaturedPosts() {
    const published = this.getPublishedPosts();
    const featured = published.filter((p) => p.featured);
    return featured.length > 0 ? featured : published.slice(0, 2);
  },

  getRelatedPosts(currentPostId, categories = [], tags = [], limit = 3) {
    const published = this.getPublishedPosts();
    return published
      .filter((p) => p.id !== currentPostId)
      .map((p) => {
        let score = 0;
        p.categories?.forEach((c) => {
          if (categories.includes(c)) score += 3;
        });
        p.tags?.forEach((t) => {
          if (tags.includes(t)) score += 2;
        });
        return { post: p, score };
      })
      .sort((a, b) => b.score - a.score || b.post.views - a.post.views)
      .slice(0, limit)
      .map((item) => item.post);
  },

  getCategoriesWithCount() {
    const published = this.getPublishedPosts();
    const counts = {};
    published.forEach((p) => {
      p.categories?.forEach((cat) => {
        counts[cat] = (counts[cat] || 0) + 1;
      });
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  },

  getTagsWithCount() {
    const published = this.getPublishedPosts();
    const counts = {};
    published.forEach((p) => {
      p.tags?.forEach((tag) => {
        counts[tag] = (counts[tag] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  },

  setPostFeatured(id, featured) {
    return this.updatePost(id, { featured: Boolean(featured) });
  },

  setPostStatus(id, status) {
    return this.updatePost(id, { status });
  },
};
