// services/commentService.js
// Business logic for Comment operations – uses the shared apiClient with HttpOnly cookie auth.

import apiClient from './apiClient';

export const commentService = {
  async getAllComments() {
    const { data } = await apiClient.get('/comments');
    return data || [];
  },

  async getCommentsByPost(postId, includeAll = false) {
    const { data } = await apiClient.get(`/comments/post/${postId}`, {
      params: { includeAll: includeAll ? 'true' : 'false' },
    });
    return data || [];
  },

  async addComment({ postId, userId, parentId = null, body }) {
    const { data } = await apiClient.post('/comments', { postId, userId, parentId, body });
    return data;
  },

  async updateComment(id, newBody, currentUserId) {
    const { data } = await apiClient.put(`/comments/${id}`, { body: newBody, userId: currentUserId });
    return data;
  },

  async deleteComment(id, currentUserId, currentUserRole) {
    // axios delete with request body requires `data` option
    await apiClient.delete(`/comments/${id}`, { data: { userId: currentUserId, userRole: currentUserRole } });
    return true;
  },

  async setCommentStatus(id, status) {
    const { data } = await apiClient.patch(`/comments/${id}/status`, { status });
    return data;
  },
};
