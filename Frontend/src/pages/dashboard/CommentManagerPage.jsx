import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useBlog } from '../../contexts/BlogContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import Badge from '../../components/common/Badge';
import UserAvatar from '../../components/common/UserAvatar';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import EmptyState from '../../components/common/EmptyState';
import { formatRelativeTime } from '../../utils/date';
import {
  MessageSquare,
  Search,
  CheckCircle,
  EyeOff,
  Trash2,
  ExternalLink,
  Filter,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function CommentManagerPage() {
  useDocumentTitle('Comment Moderation — Author Studio');
  const { user } = useAuth();
  const { posts, comments, users, setCommentStatus, deleteComment } = useBlog();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'visible' | 'hidden'
  const [deleteModalState, setDeleteModalState] = useState({ isOpen: false, commentId: null });

  // Find posts belonging to this author
  const authorPostIds = useMemo(() => {
    return posts.filter((p) => p.authorId === user?.id).map((p) => p.id);
  }, [posts, user]);

  // Comments for this author's posts
  const authorComments = useMemo(() => {
    return comments.filter((c) => authorPostIds.includes(c.postId));
  }, [comments, authorPostIds]);

  const filteredComments = useMemo(() => {
    return authorComments.filter((c) => {
      const post = posts.find((p) => p.id === c.postId);
      const commenter = users.find((u) => u.id === c.userId);

      const matchesSearch =
        c.body.toLowerCase().includes(searchTerm.toLowerCase().trim()) ||
        post?.title.toLowerCase().includes(searchTerm.toLowerCase().trim()) ||
        commenter?.name.toLowerCase().includes(searchTerm.toLowerCase().trim());

      const matchesStatus = statusFilter === 'all' || c.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [authorComments, searchTerm, statusFilter, posts, users]);

  const handleStatusChange = (commentId, nextStatus) => {
    setCommentStatus(commentId, nextStatus);
  };

  const handleConfirmDelete = () => {
    if (deleteModalState.commentId) {
      deleteComment(deleteModalState.commentId);
      setDeleteModalState({ isOpen: false, commentId: null });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-ink-200/80 dark:border-ink-800">
        <div>
          <h1 className="text-2xl font-bold font-serif-title text-ink-950 dark:text-white">
            Comment Moderation
          </h1>
          <p className="text-xs text-ink-500 mt-1">
            Review and moderate community conversations across your published articles.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-ink-400">
          <span>Total Received:</span>
          <strong className="text-ink-900 dark:text-white font-mono">{authorComments.length}</strong>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-ink-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search comment text, reader name, article..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-ink-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="flex items-center gap-1 bg-white dark:bg-ink-900 p-1 rounded-xl border border-ink-200 dark:border-ink-800 text-xs font-semibold">
          {[
            { id: 'all', label: 'All' },
            { id: 'visible', label: 'Visible' },
            { id: 'hidden', label: 'Hidden' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg transition-colors capitalize ${
                statusFilter === tab.id
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'text-ink-600 dark:text-ink-400 hover:text-ink-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Comments List */}
      {filteredComments.length === 0 ? (
        <EmptyState
          title="No comments match filter"
          description="There are no comments matching your active filter criteria."
        />
      ) : (
        <div className="space-y-3">
          {filteredComments.map((comment) => {
            const post = posts.find((p) => p.id === comment.postId);
            const commenter = users.find((u) => u.id === comment.userId) || {
              name: 'Reader',
              avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
            };

            return (
              <div
                key={comment.id}
                className="bg-white dark:bg-ink-900 rounded-2xl p-5 border border-ink-200/80 dark:border-ink-800 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all"
              >
                <div className="flex items-start gap-3.5 flex-1 min-w-0">
                  <UserAvatar
                    src={commenter.avatarUrl}
                    alt={commenter.name}
                    className="w-9 h-9 rounded-full object-cover shrink-0 ring-1 ring-ink-200"
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-xs text-ink-900 dark:text-white">
                        {commenter.name}
                      </span>
                      <span className="text-[11px] text-ink-400">
                        {formatRelativeTime(comment.createdAt)}
                      </span>
                      <Badge variant={comment.status} size="xs">
                        {comment.status}
                      </Badge>
                    </div>

                    <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">
                      "{comment.body}"
                    </p>

                    {post && (
                      <div className="text-[11px] text-ink-400 flex items-center gap-1 pt-1">
                        <span>On:</span>
                        <Link
                          to={`/post/${post.slug}`}
                          className="font-medium text-brand-600 hover:underline flex items-center gap-1 truncate max-w-md"
                        >
                          <span>{post.title}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </Link>
                      </div>
                    )}
                  </div>
                </div>

                {/* Moderation Controls */}
                <div className="flex items-center gap-2 shrink-0 self-end md:self-center border-t md:border-t-0 pt-2 md:pt-0 w-full md:w-auto justify-end">
                  {comment.status === 'hidden' && (
                    <button
                      onClick={() => handleStatusChange(comment.id, 'visible')}
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200/60 text-xs font-semibold hover:bg-emerald-100 transition-colors flex items-center gap-1.5"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Restore</span>
                    </button>
                  )}

                  {comment.status !== 'hidden' && (
                    <button
                      onClick={() => handleStatusChange(comment.id, 'hidden')}
                      className="px-3 py-1.5 rounded-xl bg-ink-100 text-ink-700 dark:bg-ink-800 dark:text-ink-300 border border-ink-200 dark:border-ink-700 text-xs font-semibold hover:bg-ink-200 transition-colors flex items-center gap-1.5"
                    >
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Hide</span>
                    </button>
                  )}

                  <button
                    onClick={() => setDeleteModalState({ isOpen: true, commentId: comment.id })}
                    className="p-1.5 rounded-xl text-ink-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    title="Delete permanently"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModalState.isOpen}
        title="Delete Comment"
        message="Are you sure you want to permanently delete this comment from your article?"
        confirmText="Delete"
        isDanger={true}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteModalState({ isOpen: false, commentId: null })}
      />
    </div>
  );
}
