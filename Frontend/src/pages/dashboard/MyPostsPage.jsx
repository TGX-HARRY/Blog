import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useBlog } from '../../contexts/BlogContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import Badge from '../../components/common/Badge';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import { formatDate } from '../../utils/date';
import {
  Search,
  PenSquare,
  Edit,
  Trash2,
  ExternalLink,
  Eye,
  CheckCircle,
  XCircle,
  Plus,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function MyPostsPage() {
  useDocumentTitle('My Articles — Author Studio');
  const { user } = useAuth();
  const { posts, deletePost, updatePost } = useBlog();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'published' | 'draft' | 'scheduled' | 'pending approval'
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteModalState, setDeleteModalState] = useState({ isOpen: false, postId: null, postTitle: '' });
  const itemsPerPage = 8;

  // Filter posts belonging to author
  const myPosts = useMemo(() => {
    return posts.filter((p) => p.authorId === user?.id);
  }, [posts, user]);

  const filteredPosts = useMemo(() => {
    return myPosts.filter((p) => {
      const matchesSearch =
        p.title.toLowerCase().includes(searchTerm.toLowerCase().trim()) ||
        p.categories?.some((c) => c.toLowerCase().includes(searchTerm.toLowerCase().trim()));

      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [myPosts, searchTerm, statusFilter]);

  const totalPages = Math.ceil(filteredPosts.length / itemsPerPage);
  const paginatedPosts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredPosts.slice(start, start + itemsPerPage);
  }, [filteredPosts, currentPage, itemsPerPage]);

  const handleTogglePublish = (post) => {
    const newStatus =
      post.status === 'published' || post.status === 'pending approval'
        ? 'draft'
        : 'pending approval';
    updatePost(post.id, { status: newStatus });
    toast.success(
      newStatus === 'pending approval'
        ? 'Article submitted for administrator approval.'
        : 'Article moved back to drafts.'
    );
  };

  const handleConfirmDelete = () => {
    if (deleteModalState.postId) {
      deletePost(deleteModalState.postId);
      setDeleteModalState({ isOpen: false, postId: null, postTitle: '' });
      toast.success('Article deleted permanently');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Add Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#272A35]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-[#F5F5F7] tracking-tight">
            My Articles
          </h1>
          <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1">
            Manage your drafts, scheduled publications, and published technical essays.
          </p>
        </div>

        <Link
          to="/dashboard/posts/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#6D28D9] text-white font-semibold text-xs shadow-glow-purple transition-all active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          <span>Write New Article</span>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by title or category..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-[#272A35] bg-[#11141B] text-[#F5F5F7] placeholder-[#71717A] focus:outline-none focus:border-[#A78BFA] focus:ring-1 focus:ring-[#A78BFA] transition-colors"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 bg-[#11141B] p-1 rounded-xl border border-[#272A35] text-xs font-semibold">
          {[
            { id: 'all', label: 'All' },
            { id: 'published', label: 'Published' },
            { id: 'draft', label: 'Drafts' },
            { id: 'scheduled', label: 'Scheduled' },
            { id: 'pending approval', label: 'Pending approval' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setStatusFilter(tab.id);
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg transition-all capitalize ${
                statusFilter === tab.id
                  ? 'bg-[#171B24] text-[#A78BFA] border border-[#A78BFA]/30 shadow-sm'
                  : 'text-[#A1A1AA] hover:text-[#F5F5F7] border border-transparent'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-[#11141B] rounded-3xl border border-[#272A35] shadow-sm overflow-hidden">
        {filteredPosts.length === 0 ? (
          <EmptyState
            title="No articles match criteria"
            description="You don't have any articles matching your search or active filter."
            actionLabel="Write New Article"
            onAction={() => (window.location.href = '/dashboard/posts/new')}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0D0F14] border-b border-[#272A35] text-[#71717A] font-mono uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">Story</th>
                  <th className="py-3.5 px-4 font-semibold">Category</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold">Engagement</th>
                  <th className="py-3.5 px-4 font-semibold">Updated</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#272A35]/60">
                {paginatedPosts.map((post) => (
                  <tr key={post.id} className="hover:bg-[#171B24]/40 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={post.coverUrl}
                          alt={post.title}
                          className="w-12 h-10 rounded-lg object-cover bg-[#171B24] border border-[#272A35] shrink-0"
                        />
                        <div className="min-w-0 max-w-xs">
                          <Link
                            to={`/post/${post.slug}`}
                            className="font-bold text-[#F5F5F7] hover:text-[#A78BFA] line-clamp-1 transition-colors"
                          >
                            {post.title}
                          </Link>
                          <span className="text-[11px] text-[#71717A] font-mono">
                            /{post.slug}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-[#A1A1AA]">
                        {post.categories?.[0] || '—'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <Badge variant={post.status} size="xs">
                        {post.status}
                      </Badge>
                    </td>

                    <td className="py-3.5 px-4 text-[#A1A1AA] font-mono text-[11px]">
                      <div className="space-y-0.5">
                        <p>{post.views || 0} views</p>
                        <p className="text-[10px] text-[#71717A]">{post.likes?.length || 0} likes</p>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-[#71717A] font-mono text-[11px]">
                      {formatDate(post.updatedAt || post.createdAt)}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Publish/Unpublish toggle */}
                        <button
                          onClick={() => handleTogglePublish(post)}
                          className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-[#F5F5F7] hover:bg-[#171B24] transition-colors"
                          title={post.status === 'published' || post.status === 'pending approval' ? 'Move to draft' : 'Submit for approval'}
                        >
                          {post.status === 'published' ? (
                            <XCircle className="w-4 h-4 text-[#FBBF24]" />
                          ) : (
                            <CheckCircle className="w-4 h-4 text-[#34D399]" />
                          )}
                        </button>

                        {/* Public Preview */}
                        <Link
                          to={`/post/${post.slug}`}
                          className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-[#A78BFA] hover:bg-[#171B24] transition-colors"
                          title="View public preview"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>

                        {/* Edit */}
                        <Link
                          to={`/dashboard/posts/${post.id}/edit`}
                          className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-[#A78BFA] hover:bg-[#171B24] transition-colors"
                          title="Edit article"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>

                        {/* Delete */}
                        <button
                          onClick={() =>
                            setDeleteModalState({
                              isOpen: true,
                              postId: post.id,
                              postTitle: post.title,
                            })
                          }
                          className="p-1.5 rounded-lg text-[#71717A] hover:text-[#FB7185] hover:bg-[#FB7185]/10 transition-colors"
                          title="Delete article"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="p-4 border-t border-[#272A35]">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => setCurrentPage(page)}
          />
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModalState.isOpen}
        title="Delete Article"
        message={`Are you sure you want to permanently delete "${deleteModalState.postTitle}"? All associated comments and metrics will be wiped.`}
        confirmText="Delete Story"
        isDanger={true}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteModalState({ isOpen: false, postId: null, postTitle: '' })}
      />
    </div>
  );
}
