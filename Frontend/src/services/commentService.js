// services/commentService.js
// Business logic for Comment operations – uses the shared apiClient with HttpOnly cookie auth.

import apiClient from './apiClient';

export const commentService = {
  async getAllComments(params = {}) {
    const { data } = await apiClient.get('/comments', { params });
    return data;
  },

  async getCommentsByPost(postId, includeHidden = false, params = {}) {
    const { data } = await apiClient.get(`/comments/post/${postId}`, {
      params: {
        ...params,
        includeHidden: includeHidden ? 'true' : 'false',
      },
    });
    return data;
  },

  async getAllCommentsByPost(postId, includeHidden = false) {
    const firstPage = await this.getCommentsByPost(postId, includeHidden, { page: 1, limit: 50 });
    const comments = firstPage.comments || [];
    for (let page = 2; page <= firstPage.totalPages; page += 1) {
      const nextPage = await this.getCommentsByPost(postId, includeHidden, { page, limit: 50 });
      comments.push(
        ...nextPage.comments
      );
    }
    return comments;
  },

  async addComment({ postId, parentId = null, body }) {
    const { data } = await apiClient.post('/comments', { postId, parentId, body });
    return data;
  },

  async updateComment(id, newBody) {
    const { data } = await apiClient.put(`/comments/${id}`, { body: newBody });
    return data;
  },

  async deleteComment(id) {
    await apiClient.delete(`/comments/${id}`);
    return true;
  },

  async setCommentStatus(id, status) {
    const { data } = await apiClient.patch(`/comments/${id}/status`, { status });
    return data;
  },
};
