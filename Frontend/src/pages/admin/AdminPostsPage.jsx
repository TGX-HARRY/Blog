import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useBlog } from '../../contexts/BlogContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import Badge from '../../components/common/Badge';
import UserAvatar from '../../components/common/UserAvatar';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import { formatDate } from '../../utils/date';
import {
  Search,
  Sparkles,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  XCircle,
  Filter,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminPostsPage() {
  useDocumentTitle('All Posts Directory — Platform Administration');
  const {
    posts,
    users,
    categories,
    getAuthor,
    setPostFeatured,
    setPostStatus,
    deletePost,
  } = useBlog();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAuthor, setSelectedAuthor] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteModalState, setDeleteModalState] = useState({ isOpen: false, postId: null, postTitle: '' });
  const itemsPerPage = 10;

  // Authors list for filter
  const authors = useMemo(() => {
    return users.filter((u) => u.role === 'author' || u.role === 'admin');
  }, [users]);

  // Filtering
  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      const q = searchTerm.toLowerCase().trim();
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.excerpt?.toLowerCase().includes(q);

      const matchesAuthor = !selectedAuthor || p.authorId === selectedAuthor;
      const matchesCategory = !selectedCategory || p.categories?.includes(selectedCategory);
      const matchesStatus = !selectedStatus || p.status === selectedStatus;

      return matchesSearch && matchesAuthor && matchesCategory && matchesStatus;
    });
  }, [posts, searchTerm, selectedAuthor, selectedCategory, selectedStatus]);

  const totalPages = Math.ceil(filteredPosts.length / itemsPerPage);
  const paginatedPosts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredPosts.slice(start, start + itemsPerPage);
  }, [filteredPosts, currentPage, itemsPerPage]);

  const handleToggleFeatured = (post) => {
    const newFeatured = !post.featured;
    setPostFeatured(post.id, newFeatured);
    toast.success(newFeatured ? 'Article featured on homepage hero!' : 'Article unfeatured.');
  };

  const handleTogglePublish = (post) => {
    const newStatus = post.status === 'published' ? 'draft' : 'published';
    setPostStatus(post.id, newStatus);
    toast.success(`Post status set to ${newStatus}`);
  };

  const handleConfirmDelete = () => {
    if (deleteModalState.postId) {
      deletePost(deleteModalState.postId);
      setDeleteModalState({ isOpen: false, postId: null, postTitle: '' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-ink-200/80 dark:border-ink-800">
        <div>
          <h1 className="text-2xl font-bold font-serif-title text-ink-950 dark:text-white">
            Global Post Directory
          </h1>
          <p className="text-xs text-ink-500 mt-1">
            Supervise, feature, publish, or purge articles from all contributing authors.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-ink-400">
          <span>Total Database Records:</span>
          <strong className="text-ink-900 dark:text-white font-mono">{posts.length}</strong>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-white dark:bg-ink-900 p-4 rounded-3xl border border-ink-200/80 dark:border-ink-800 shadow-xs">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search title, keywords..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-800 text-ink-900 dark:text-white focus:outline-none"
          />
        </div>

        {/* Filter by Author */}
        <div>
          <select
            value={selectedAuthor}
            onChange={(e) => {
              setSelectedAuthor(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full py-2 px-3 text-xs rounded-xl border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-800 text-ink-700 dark:text-ink-300 focus:outline-none cursor-pointer"
          >
            <option value="">All Authors</option>
            {authors.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.role})
              </option>
            ))}
          </select>
        </div>

        {/* Filter by Category */}
        <div>
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full py-2 px-3 text-xs rounded-xl border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-800 text-ink-700 dark:text-ink-300 focus:outline-none cursor-pointer"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Filter by Status */}
        <div>
          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full py-2 px-3 text-xs rounded-xl border border-ink-200 dark:border-ink-700 bg-ink-50 dark:bg-ink-800 text-ink-700 dark:text-ink-300 focus:outline-none cursor-pointer capitalize"
          >
            <option value="">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
            <option value="pending approval">Pending approval</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white dark:bg-ink-900 rounded-3xl border border-ink-200/80 dark:border-ink-800 shadow-xs overflow-hidden">
        {filteredPosts.length === 0 ? (
          <EmptyState
            title="No matching posts found"
            description="Adjust your admin filters to see more results."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ink-50/70 dark:bg-ink-800/40 border-b border-ink-200/80 dark:border-ink-800 text-ink-500 font-medium">
                <tr>
                  <th className="py-3 px-4 font-semibold">Article & Slug</th>
                  <th className="py-3 px-4 font-semibold">Author</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold">Featured</th>
                  <th className="py-3 px-4 font-semibold">Views</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100 dark:divide-ink-800/60">
                {paginatedPosts.map((post) => {
                  const author = getAuthor(post.authorId);
                  return (
                    <tr key={post.id} className="hover:bg-ink-50/50 dark:hover:bg-ink-800/30 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={post.coverUrl}
                            alt={post.title}
                            className="w-10 h-8 rounded-lg object-cover bg-ink-100 shrink-0"
                          />
                          <div className="min-w-0 max-w-xs">
                            <Link
                              to={`/post/${post.slug}`}
                              className="font-bold text-ink-900 dark:text-white hover:text-purple-600 line-clamp-1"
                            >
                              {post.title}
                            </Link>
                            <span className="text-[10px] text-ink-400 font-mono">
                              /{post.slug}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <UserAvatar
                            src={author.avatarUrl}
                            alt={author.name}
                            className="w-5 h-5 rounded-full object-cover"
                          />
                          <span className="text-ink-700 dark:text-ink-300 font-semibold truncate max-w-[120px]">
                            {author.name}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-semibold text-ink-600 dark:text-ink-400">
                          {post.categories?.[0] || '—'}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <Badge variant={post.status} size="xs">
                          {post.status}
                        </Badge>
                      </td>

                      <td className="py-3 px-4">
                        <button
                          onClick={() => handleToggleFeatured(post)}
                          className={`p-1.5 rounded-lg border transition-all ${
                            post.featured
                              ? 'bg-amber-50 text-amber-600 border-amber-200'
                              : 'text-ink-300 border-transparent hover:border-ink-200'
                          }`}
                          title={post.featured ? 'Remove from featured' : 'Mark as featured hero story'}
                        >
                          <Sparkles className="w-3.5 h-3.5 fill-current" />
                        </button>
                      </td>

                      <td className="py-3 px-4 text-ink-500 font-mono">
                        {post.views || 0}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {/* Publish/Unpublish */}
                          <button
                            onClick={() => handleTogglePublish(post)}
                            className="p-1.5 rounded-lg text-ink-500 hover:text-purple-600 hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors"
                            title={post.status === 'published' ? 'Unpublish to draft' : 'Publish live'}
                          >
                            {post.status === 'published' ? (
                              <XCircle className="w-3.5 h-3.5 text-amber-500" />
                            ) : (
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                            )}
                          </button>

                          {/* Public View */}
                          <Link
                            to={`/post/${post.slug}`}
                            className="p-1.5 rounded-lg text-ink-500 hover:text-purple-600 hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors"
                            title="View live post"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>

                          {/* Edit */}
                          <Link
                            to={`/dashboard/posts/${post.id}/edit`}
                            className="p-1.5 rounded-lg text-ink-500 hover:text-purple-600 hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors"
                            title="Edit article"
                          >
                            <Edit className="w-3.5 h-3.5" />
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
                            className="p-1.5 rounded-lg text-ink-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                            title="Purge post"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="p-4 border-t border-ink-100 dark:border-ink-800">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => setCurrentPage(page)}
          />
        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModalState.isOpen}
        title="Admin Purge Story"
        message={`Are you sure you want to delete "${deleteModalState.postTitle}" permanently across the entire platform?`}
        confirmText="Confirm Purge"
        isDanger={true}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteModalState({ isOpen: false, postId: null, postTitle: '' })}
      />
    </div>
  );
}
