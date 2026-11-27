// services/postService.js
// Business logic for Post operations – uses the shared apiClient with HttpOnly cookie auth.

import apiClient from './apiClient';

const normalizePost = (post) => {
  if (!post) return post;
  const normalizeIds = (ids) =>
    Array.isArray(ids) ? ids.map((id) => String(id?._id ?? id)) : [];

  return {
    ...post,
    id: String(post.id ?? post._id),
    authorId: String(post.authorId?._id ?? post.authorId ?? ''),
    status: String(post.status || '').toLowerCase(),
    likes: normalizeIds(post.likes),
    bookmarks: normalizeIds(post.bookmarks),
  };
};

const normalizePosts = (posts) =>
  Array.isArray(posts) ? posts.map(normalizePost) : [];

export const postService = {
  async getAllPosts(params = {}) {
    const { data } = await apiClient.get('/posts', { params });
    return { ...data, posts: normalizePosts(data?.posts) };
  },

  async getPublishedPosts() {
    const { data } = await apiClient.get('/posts/published');
    return normalizePosts(data);
  },

  async getPostBySlug(slug) {
    const { data } = await apiClient.get(`/posts/slug/${slug}`);
    return normalizePost(data) || null;
  },

  async getPostById(id) {
    const { data } = await apiClient.get(`/posts/${id}`);
    return normalizePost(data) || null;
  },

  async createPost(post) {
    const payload = { ...post };
    if (payload.status) payload.status = payload.status.toUpperCase();
    delete payload.authorId;
    const { data } = await apiClient.post('/posts', payload);
    return normalizePost(data);
  },

  async updatePost(id, updates) {
    const payload = { ...updates };
    if (payload.status) payload.status = payload.status.toUpperCase();
    const { data } = await apiClient.put(`/posts/${id}`, payload);
    return normalizePost(data);
  },

  async deletePost(id) {
    await apiClient.delete(`/posts/${id}`);
    return true;
  },

  async toggleLike(postId) {
    const { data } = await apiClient.post(`/posts/${postId}/like`);
    return data;
  },

  async toggleBookmark(postId) {
    const { data } = await apiClient.post(`/posts/${postId}/bookmark`);
    return data;
  },

  async incrementViewCount(postId) {
    await apiClient.post(`/posts/${postId}/view`);
  },

  async getFeaturedPosts() {
    const { data } = await apiClient.get('/posts/featured');
    return normalizePosts(data);
  },

  async getRelatedPosts(currentPostId, categories = [], tags = [], limit = 3) {
    const { data } = await apiClient.get(`/posts/${currentPostId}/related`, {
      params: { categories: categories.join(','), tags: tags.join(','), limit },
    });
    return normalizePosts(data);
  },

  async getCategoriesWithCount() {
    const { data } = await apiClient.get('/posts/categories');
    return data || [];
  },

  async getTagsWithCount() {
    const { data } = await apiClient.get('/posts/tags');
    return data || [];
  },

  async setPostFeatured(id, featured) {
    const { data } = await apiClient.patch(`/posts/${id}/featured`, { featured });
    return normalizePost(data);
  },

  async setPostStatus(id, status, scheduledAt) {
    const payload = { status: status.toUpperCase() };
    if (scheduledAt !== undefined) payload.scheduledAt = scheduledAt;
    const { data } = await apiClient.patch(`/posts/${id}/status`, payload);
    return normalizePost(data);
  },
};
