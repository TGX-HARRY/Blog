import React, { useEffect, useState } from 'react';
import { useBlog } from '../../contexts/BlogContext';
import { useAuth } from '../../contexts/AuthContext';
import { formatRelativeTime } from '../../utils/date';
import Badge from '../common/Badge';
import UserAvatar from '../common/UserAvatar';
import ConfirmationModal from '../common/ConfirmationModal';
import { MessageSquare, Reply, Edit3, Trash2, Send, CornerDownRight } from 'lucide-react';
import toast from 'react-hot-toast';

function CommentItem({ comment, postAuthorId, onReply, allComments }) {
  const { user } = useAuth();
  const { users, updateComment, deleteComment } = useBlog();
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(comment.body);
  const [isDeleting, setIsDeleting] = useState(false);

  const commenter = users.find((u) => u.id === comment.userId) || {
    id: comment.userId,
    name: 'Reader',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    role: 'reader',
  };

  const isOwner = user?.id === comment.userId;
  const isPostAuthor = user?.id === postAuthorId;
  const isAdmin = user?.role === 'admin';
  const canDelete = isOwner || isPostAuthor || isAdmin;

  const replies = allComments.filter(
    (c) => c.parentId === comment.id && c.status !== 'hidden'
  );

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editText.trim()) {
      toast.error('Comment cannot be empty');
      return;
    }
    updateComment(comment.id, editText);
    setIsEditing(false);
  };

  return (
    <div className="group/item">
      <div className="p-4 sm:p-5 rounded-2xl bg-[#11141B] border border-[#272A35] transition-all shadow-dark-card">
        {/* Comment Header */}
        <div className="flex items-center justify-between gap-3 mb-2.5">
          <div className="flex items-center gap-2.5">
            <UserAvatar
              src={commenter.avatarUrl}
              alt={commenter.name}
              className="w-8 h-8 rounded-full object-cover ring-1 ring-[#272A35]"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#F5F5F7]">
                  {commenter.name}
                </span>
                {commenter.role && commenter.role !== 'reader' && (
                  <Badge variant={commenter.role} size="xs">
                    {commenter.role}
                  </Badge>
                )}
                {comment.userId === postAuthorId && (
                  <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-[#A78BFA] bg-[#A78BFA]/10 border border-[#A78BFA]/30 px-1.5 py-0.5 rounded">
                    Author
                  </span>
                )}
              </div>
              <span className="text-[11px] text-[#71717A]">
                {formatRelativeTime(comment.createdAt)}
              </span>
            </div>
          </div>

          {/* Comment Actions (Edit, Delete) */}
          <div className="flex items-center gap-1 opacity-75 group-hover/item:opacity-100 transition-opacity">
            {isOwner && !isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="p-1.5 text-[#71717A] hover:text-[#A78BFA] rounded-lg hover:bg-[#171B24] transition-colors"
                title="Edit comment"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
            )}
            {canDelete && (
              <button
                onClick={() => setIsDeleting(true)}
                className="p-1.5 text-[#71717A] hover:text-[#FB7185] rounded-lg hover:bg-[#FB7185]/10 transition-colors"
                title="Delete comment"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Comment Body or Edit Input */}
        {isEditing ? (
          <form onSubmit={handleSaveEdit} className="mt-2 space-y-2">
            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="w-full text-xs p-3 rounded-xl border border-[#272A35] bg-[#171B24] text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#A78BFA]"
              rows={3}
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditText(comment.body);
                  setIsEditing(false);
                }}
                className="px-2.5 py-1 text-xs text-[#71717A] hover:text-[#F5F5F7] hover:bg-[#171B24] rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1 text-xs font-semibold text-white bg-[#8B5CF6] hover:bg-[#7C3AED] rounded-lg shadow-glow-purple"
              >
                Save Changes
              </button>
            </div>
          </form>
        ) : (
          <p className="text-xs sm:text-sm text-[#D4D4D8] leading-relaxed pl-1 whitespace-pre-wrap">
            {comment.body}
          </p>
        )}

        {/* Reply Trigger */}
        {!isEditing && (
          <div className="mt-3 pt-2 flex items-center justify-between border-t border-[#272A35]/60 text-xs">
            <button
              onClick={() => onReply(comment.id, commenter.name)}
              className="flex items-center gap-1.5 text-[#71717A] hover:text-[#A78BFA] font-medium"
            >
              <Reply className="w-3.5 h-3.5" />
              <span>Reply</span>
            </button>
          </div>
        )}
      </div>

      {/* Confirmation Modal for Delete */}
      <ConfirmationModal
        isOpen={isDeleting}
        title="Delete Comment"
        message="Are you sure you want to delete this comment? Any nested replies will also be permanently removed."
        confirmText="Delete"
        isDanger={true}
        onConfirm={() => deleteComment(comment.id)}
        onClose={() => setIsDeleting(false)}
      />

      {/* Nested Replies Rendering */}
      {replies.length > 0 && (
        <div className="pl-6 md:pl-8 mt-3 space-y-3 border-l-2 border-[#A78BFA]/30 ml-4">
          {replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              postAuthorId={postAuthorId}
              onReply={onReply}
              allComments={allComments}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CommentSection({ postId, postAuthorId }) {
  const { user } = useAuth();
  const { comments, addComment, refreshCommentsForPost } = useBlog();
  const [commentText, setCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);

  const postComments = comments.filter((comment) => comment.postId === postId && comment.status !== 'hidden');
  const rootComments = postComments.filter((c) => !c.parentId);

  useEffect(() => {
    refreshCommentsForPost(postId).catch((error) => {
      toast.error(error.response?.data?.message || 'Unable to load comments.');
    });
  }, [postId, refreshCommentsForPost]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) {
      toast.error('Please type a comment before posting');
      return;
    }

    try {
      await addComment(postId, commentText, replyingTo ? replyingTo.commentId : null);
      setCommentText('');
      setReplyingTo(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to post your comment.');
    }
  };

  return (
    <section aria-labelledby="discussion-heading" className="mt-16 pt-12 border-t border-[#272A35]">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-xl bg-[#11141B] border border-[#272A35] text-[#A78BFA] shadow-xs">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 id="discussion-heading" className="text-2xl font-bold font-serif-title text-[#F5F5F7]">
              Community Discussion ({postComments.length})
            </h3>
            <p className="text-xs text-[#71717A] mt-0.5">Share architectural questions and engineering perspectives</p>
          </div>
        </div>
      </div>

      {/* Add / Reply Comment Form */}
      <form onSubmit={handleSubmit} className="mb-10 bg-[#11141B] rounded-3xl border border-[#272A35] p-5 sm:p-6 shadow-dark-card">
        {replyingTo && (
          <div className="flex items-center justify-between mb-3 px-3.5 py-2 rounded-xl bg-[#171B24] border border-[#272A35] text-xs text-[#A78BFA]">
            <span className="flex items-center gap-1.5">
              <CornerDownRight className="w-3.5 h-3.5 text-[#67E8F9]" />
              Replying to <strong className="text-white">{replyingTo.commenterName}</strong>
            </span>
            <button
              type="button"
              onClick={() => setReplyingTo(null)}
              className="text-xs text-[#71717A] hover:text-white"
            >
              Cancel
            </button>
          </div>
        )}

        <div className="flex items-start gap-3.5">
          <UserAvatar
            src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
            alt={user?.name || 'User'}
            className="w-9 h-9 rounded-full object-cover shrink-0 ring-1 ring-[#272A35]"
          />
          <div className="flex-1">
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={
                user
                  ? replyingTo
                    ? `Write your reply to ${replyingTo.commenterName}...`
                    : 'Share your perspective or constructive question...'
                  : 'Sign in to join the discussion...'
              }
              rows={3}
              className="w-full p-4 text-xs sm:text-sm rounded-2xl border border-[#272A35] bg-[#0D0F14] text-[#F5F5F7] placeholder-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#A78BFA] transition-all resize-y leading-relaxed"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] text-[#71717A]">
                Markdown supported. Please keep discussions constructive.
              </span>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-[#8B5CF6] hover:bg-[#7C3AED] rounded-xl shadow-glow-purple transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{replyingTo ? 'Post Reply' : 'Post Comment'}</span>
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Comments List */}
      {rootComments.length === 0 ? (
        <div className="text-center py-12 bg-[#11141B]/40 rounded-3xl border border-dashed border-[#272A35]">
          <p className="text-xs sm:text-sm text-[#71717A]">
            No comments on this article yet. Be the first to start the discussion!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {rootComments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              postAuthorId={postAuthorId}
              onReply={(id, name) => setReplyingTo({ commentId: id, commenterName: name })}
              allComments={postComments}
            />
          ))}
        </div>
      )}
    </section>
  );
}
