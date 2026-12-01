import React, { useState, useMemo } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useBlog } from '../../contexts/BlogContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import Badge from '../../components/common/Badge';
import UserAvatar from '../../components/common/UserAvatar';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import { formatDate } from '../../utils/date';
import {
  Users,
  Search,
  ShieldCheck,
  UserCheck,
  BookOpen,
  UserX,
  UserPlus,
  Eye,
  X,
  AlertTriangle,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminUsersPage() {
  useDocumentTitle('User Directory & Roles — Platform Administration');
  const { user: currentAdmin } = useAuth();
  const { users, posts, updateUserRole, updateUserStatus } = useBlog();

  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [selectedUserModal, setSelectedUserModal] = useState(null);
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    action: null,
  });

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const q = searchTerm.toLowerCase().trim();
      const matchesSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.bio?.toLowerCase().includes(q);

      const matchesRole = roleFilter === 'all' || u.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, searchTerm, roleFilter]);

  const handleRoleChange = (targetUser, newRole) => {
    if (targetUser.id === currentAdmin?.id && newRole !== 'admin') {
      toast.error('Self-Demotion Safeguard: You cannot remove your own admin access!');
      return;
    }

    setConfirmModal({
      isOpen: true,
      title: 'Update User Permission',
      message: `Are you sure you want to change ${targetUser.name}'s role to "${newRole.toUpperCase()}"?`,
      action: () => updateUserRole(targetUser.id, newRole),
    });
  };

  const handleStatusToggle = (targetUser) => {
    const nextStatus = targetUser.status === 'active' ? 'suspended' : 'active';
    if (targetUser.id === currentAdmin?.id && nextStatus !== 'active') {
      toast.error('Safeguard: You cannot suspend your own administrative account.');
      return;
    }

    setConfirmModal({
      isOpen: true,
      title: `${nextStatus === 'active' ? 'Reactivate' : 'Suspend'} User Account`,
      message: `Are you sure you want to ${nextStatus === 'active' ? 'reactivate' : 'suspend'} ${targetUser.name}'s access?`,
      action: () => updateUserStatus(targetUser.id, nextStatus),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-ink-200/80 dark:border-ink-800">
        <div>
          <h1 className="text-2xl font-bold font-serif-title text-ink-950 dark:text-white">
            Member Directory & Roles
          </h1>
          <p className="text-xs text-ink-500 mt-1">
            Grant author privileges, promote administrators, and manage community status.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-ink-400">
          <span>Total Accounts:</span>
          <strong className="text-ink-900 dark:text-white font-mono">{users.length}</strong>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, email, or bio..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-ink-900 dark:text-white focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 bg-white dark:bg-ink-900 p-1 rounded-xl border border-ink-200 dark:border-ink-800 text-xs font-semibold">
          {[
            { id: 'all', label: 'All Roles' },
            { id: 'reader', label: 'Readers' },
            { id: 'author', label: 'Authors' },
            { id: 'admin', label: 'Admins' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setRoleFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg transition-colors capitalize ${
                roleFilter === tab.id
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-ink-600 dark:text-ink-400 hover:text-ink-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white dark:bg-ink-900 rounded-3xl border border-ink-200/80 dark:border-ink-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ink-50/70 dark:bg-ink-800/40 border-b border-ink-200/80 dark:border-ink-800 text-ink-500 font-medium">
              <tr>
                <th className="py-3 px-4 font-semibold">User</th>
                <th className="py-3 px-4 font-semibold">Current Role</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Stories Written</th>
                <th className="py-3 px-4 font-semibold">Registered</th>
                <th className="py-3 px-4 font-semibold text-right">Role Governance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 dark:divide-ink-800/60">
              {filteredUsers.map((u) => {
                const userPostsCount = posts.filter((p) => p.authorId === u.id).length;
                const isCurrentSelf = u.id === currentAdmin?.id;

                return (
                  <tr key={u.id} className="hover:bg-ink-50/50 dark:hover:bg-ink-800/30 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          src={u.avatarUrl}
                          alt={u.name}
                          className="w-8 h-8 rounded-full object-cover shrink-0 ring-1 ring-ink-200"
                        />
                        <div className="min-w-0">
                          <button
                            onClick={() => setSelectedUserModal(u)}
                            className="font-bold text-ink-900 dark:text-white hover:text-purple-600 text-left truncate block max-w-xs"
                          >
                            {u.name} {isCurrentSelf && <span className="text-[10px] text-purple-600 font-mono">(You)</span>}
                          </button>
                          <span className="text-[11px] text-ink-400">
                            {u.email}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <Badge variant={u.role} size="xs" className="capitalize">
                        {u.role}
                      </Badge>
                    </td>

                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleStatusToggle(u)}
                        disabled={isCurrentSelf || u.role === 'admin'}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition-all ${
                          u.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-zinc-100 text-zinc-600 border-zinc-300 hover:bg-zinc-200'
                        } ${isCurrentSelf || u.role === 'admin' ? 'cursor-not-allowed opacity-80' : 'cursor-pointer'}`}
                        title={isCurrentSelf ? 'Cannot suspend self' : u.role === 'admin' ? 'Administrator accounts cannot be changed here' : 'Click to toggle status'}
                      >
                        {u.status?.toUpperCase() || 'ACTIVE'}
                      </button>
                    </td>

                    <td className="py-3 px-4 font-mono text-ink-600 dark:text-ink-400">
                      {userPostsCount} {userPostsCount === 1 ? 'post' : 'posts'}
                    </td>

                    <td className="py-3 px-4 text-ink-400">
                      {formatDate(u.createdAt)}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Role selection dropdown */}
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u, e.target.value)}
                          disabled={isCurrentSelf || u.role === 'admin'}
                          className={`text-xs p-1 rounded-lg border border-ink-200 dark:border-ink-700 bg-white dark:bg-ink-900 text-ink-700 dark:text-ink-300 focus:outline-none ${
                            isCurrentSelf || u.role === 'admin' ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
                          }`}
                        >
                          <option value="reader">Reader</option>
                          <option value="author">Author</option>
                          <option value="admin" disabled>Admin (fixed)</option>
                        </select>

                        {/* View modal details */}
                        <button
                          onClick={() => setSelectedUserModal(u)}
                          className="p-1 text-ink-400 hover:text-purple-600 rounded"
                          title="View user details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Details Dialog Modal */}
      {selectedUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-ink-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-ink-200 dark:border-ink-800">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <UserAvatar
                  src={selectedUserModal.avatarUrl}
                  alt={selectedUserModal.name}
                  className="w-14 h-14 rounded-2xl object-cover ring-2 ring-purple-500/20"
                />
                <div>
                  <h3 className="text-base font-bold text-ink-900 dark:text-white">
                    {selectedUserModal.name}
                  </h3>
                  <p className="text-xs text-ink-400">{selectedUserModal.email}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedUserModal(null)}
                className="p-1 rounded-lg text-ink-400 hover:text-ink-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 space-y-3 text-xs">
              <div>
                <span className="font-semibold text-ink-400 uppercase tracking-wider block mb-1">
                  Biography:
                </span>
                <p className="text-ink-700 dark:text-ink-300 bg-ink-50 dark:bg-ink-800 p-3 rounded-xl leading-relaxed">
                  {selectedUserModal.bio || 'No biography set.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-2.5 rounded-xl border border-ink-100 dark:border-ink-800">
                  <span className="text-ink-400 block text-[10px] uppercase font-mono">Role</span>
                  <Badge variant={selectedUserModal.role} size="xs" className="mt-1 capitalize">
                    {selectedUserModal.role}
                  </Badge>
                </div>

                <div className="p-2.5 rounded-xl border border-ink-100 dark:border-ink-800">
                  <span className="text-ink-400 block text-[10px] uppercase font-mono">Status</span>
                  <Badge variant={selectedUserModal.status} size="xs" className="mt-1 capitalize">
                    {selectedUserModal.status}
                  </Badge>
                </div>
              </div>

              <div className="pt-2 text-ink-400 text-[11px]">
                Registered on: {formatDate(selectedUserModal.createdAt)}
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setSelectedUserModal(null)}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-ink-100 dark:bg-ink-800 text-ink-700 dark:text-ink-300 hover:bg-ink-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmText="Confirm Change"
        onConfirm={() => {
          if (confirmModal.action) confirmModal.action();
        }}
        onClose={() => setConfirmModal({ isOpen: false, title: '', message: '', action: null })}
      />
    </div>
  );
}
