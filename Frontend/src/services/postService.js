// services/postService.js
// Business logic for Post operations – now using backend API via axios.

import axios from 'axios';

// Base URL of the backend API (ensure the backend is running on this port)
const api = axios.create({ baseURL: 'http://localhost:4000/api' });

export const postService = {
  async getAllPosts(params = {}) {
    const { data } = await api.get('/posts', { params });
    // Backend returns { page, total, pageSize, posts }
    return data.posts || [];
  },

  async getPublishedPosts() {
    const { data } = await api.get('/posts/published');
    // Backend returns an array directly
    return data || [];
  },

  async getPostBySlug(slug) {
    const { data } = await api.get(`/posts/slug/${slug}`);
    return data || null;
  },

  async getPostById(id) {
    const { data } = await api.get(`/posts/${id}`);
    return data || null;
  },

  async createPost(data) {
    const { data: res } = await api.post('/posts', data);
    return res;
  },

  async updatePost(id, updates) {
    const { data: res } = await api.put(`/posts/${id}`, updates);
    return res;
  },

  async deletePost(id) {
    await api.delete(`/posts/${id}`);
    return true;
  },

  async toggleLike(postId, userId) {
    const { data } = await api.post(`/posts/${postId}/like`, { userId });
    return data;
  },

  async toggleBookmark(postId, userId) {
    const { data } = await api.post(`/posts/${postId}/bookmark`, { userId });
    return data;
  },

  async incrementViewCount(postId) {
    await api.post(`/posts/${postId}/view`);
  },

  async getFeaturedPosts() {
    const { data } = await api.get('/posts/featured');
    return data || [];
  },

  async getRelatedPosts(currentPostId, categories = [], tags = [], limit = 3) {
    const { data } = await api.get(`/posts/${currentPostId}/related`, {
      params: { categories: categories.join(','), tags: tags.join(','), limit },
    });
    return data || [];
  },

  async getCategoriesWithCount() {
    const { data } = await api.get('/posts/categories');
    return data || [];
  },

  async getTagsWithCount() {
    const { data } = await api.get('/posts/tags');
    return data || [];
  },

  async setPostFeatured(id, featured) {
    const { data } = await api.patch(`/posts/${id}/featured`, { featured });
    return data;
  },

  async setPostStatus(id, status) {
    const { data } = await api.patch(`/posts/${id}/status`, { status });
    return data;
  },
};
