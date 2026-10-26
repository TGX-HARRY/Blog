// services/commentService.js
// Business logic for Comment operations – now using backend API via axios.

import axios from 'axios';

// Base URL of the backend API
const api = axios.create({ baseURL: 'http://localhost:4000/api' });

export const commentService = {
  async getAllComments() {
    const { data } = await api.get('/comments');
    return data || [];
  },

  async getCommentsByPost(postId, includeAll = false) {
    const { data } = await api.get(`/comments/post/${postId}`, {
      params: { includeAll: includeAll ? 'true' : 'false' },
    });
    return data || [];
  },

  async addComment({ postId, userId, parentId = null, body }) {
    const { data } = await api.post('/comments', { postId, userId, parentId, body });
    return data;
  },

  async updateComment(id, newBody, currentUserId) {
    const { data } = await api.put(`/comments/${id}`, { body: newBody, userId: currentUserId });
    return data;
  },

  async deleteComment(id, currentUserId, currentUserRole) {
    // axios delete with request body requires `data` option
    await api.delete(`/comments/${id}`, { data: { userId: currentUserId, userRole: currentUserRole } });
    return true;
  },

  async setCommentStatus(id, status) {
    const { data } = await api.patch(`/comments/${id}/status`, { status });
    return data;
  },
};
