import { storageService } from './storageService';

export const commentService = {
  getAllComments() {
    return storageService.get(storageService.KEYS.COMMENTS) || [];
  },

  getCommentsByPost(postId, includeAll = false) {
    const comments = this.getAllComments();
    return comments.filter((c) => {
      if (c.postId !== postId) return false;
      if (includeAll) return true;
      return c.status === 'approved' && c.isApproved;
    });
  },

  addComment({ postId, userId, parentId = null, body }) {
    if (!body || !body.trim()) throw new Error('Comment cannot be empty');

    const comments = this.getAllComments();
    const now = new Date().toISOString();

    const newComment = {
      id: `comm-${Date.now()}`,
      postId,
      userId,
      parentId: parentId || null,
      body: body.trim(),
      isApproved: true, // Auto-approve demo comments so user immediately sees their interaction
      status: 'approved',
      createdAt: now,
      updatedAt: now,
    };

    comments.push(newComment);
    storageService.set(storageService.KEYS.COMMENTS, comments);
    return newComment;
  },

  updateComment(id, newBody, currentUserId) {
    const comments = this.getAllComments();
    const index = comments.findIndex((c) => c.id === id);
    if (index === -1) throw new Error('Comment not found');

    const comment = comments[index];
    if (comment.userId !== currentUserId) {
      throw new Error('You can only edit your own comments');
    }

    comment.body = newBody.trim();
    comment.updatedAt = new Date().toISOString();
    comments[index] = comment;

    storageService.set(storageService.KEYS.COMMENTS, comments);
    return comment;
  },

  deleteComment(id, currentUserId, currentUserRole) {
    const comments = this.getAllComments();
    const comment = comments.find((c) => c.id === id);
    if (!comment) throw new Error('Comment not found');

    const isOwner = comment.userId === currentUserId;
    const isStaff = currentUserRole === 'admin' || currentUserRole === 'author';

    if (!isOwner && !isStaff) {
      throw new Error('Unauthorized to delete this comment');
    }

    // Also delete or orphan child comments
    const remaining = comments.filter((c) => c.id !== id && c.parentId !== id);
    storageService.set(storageService.KEYS.COMMENTS, remaining);
    return true;
  },

  setCommentStatus(id, status) {
    const validStatuses = ['approved', 'pending', 'hidden'];
    if (!validStatuses.includes(status)) throw new Error('Invalid status');

    const comments = this.getAllComments();
    const index = comments.findIndex((c) => c.id === id);
    if (index === -1) throw new Error('Comment not found');

    comments[index].status = status;
    comments[index].isApproved = status === 'approved';
    comments[index].updatedAt = new Date().toISOString();

    storageService.set(storageService.KEYS.COMMENTS, comments);
    return comments[index];
  },
};
