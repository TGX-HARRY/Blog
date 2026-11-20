// services/postService.js
// Business logic for Post operations – uses the shared apiClient with HttpOnly cookie auth.

import apiClient from './apiClient';

export const postService = {
  async getAllPosts(params = {}) {
    const { data } = await apiClient.get('/posts', { params });
    // Backend returns { page, total, pageSize, posts }
    return data.posts || [];
  },

  async getPublishedPosts() {
    const { data } = await apiClient.get('/posts/published');
    // Backend returns an array directly
    return data || [];
  },

  async getPostBySlug(slug) {
    const { data } = await apiClient.get(`/posts/slug/${slug}`);
    return data || null;
  },

  async getPostById(id) {
    const { data } = await apiClient.get(`/posts/${id}`);
    return data || null;
  },

  async createPost(data) {
    const { data: res } = await apiClient.post('/posts', data);
    return res;
  },

  async updatePost(id, updates) {
    const { data: res } = await apiClient.put(`/posts/${id}`, updates);
    return res;
  },

  async deletePost(id) {
    await apiClient.delete(`/posts/${id}`);
    return true;
  },

  async toggleLike(postId, userId) {
    const { data } = await apiClient.post(`/posts/${postId}/like`, { userId });
    return data;
  },

  async toggleBookmark(postId, userId) {
    const { data } = await apiClient.post(`/posts/${postId}/bookmark`, { userId });
    return data;
  },

  async incrementViewCount(postId) {
    await apiClient.post(`/posts/${postId}/view`);
  },

  async getFeaturedPosts() {
    const { data } = await apiClient.get('/posts/featured');
    return data || [];
  },

  async getRelatedPosts(currentPostId, categories = [], tags = [], limit = 3) {
    const { data } = await apiClient.get(`/posts/${currentPostId}/related`, {
      params: { categories: categories.join(','), tags: tags.join(','), limit },
    });
    return data || [];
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
    return data;
  },

  async setPostStatus(id, status) {
    const { data } = await apiClient.patch(`/posts/${id}/status`, { status });
    return data;
  },
};
