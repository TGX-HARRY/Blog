import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useBlog } from '../../contexts/BlogContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { adminService } from '../../services/adminService';
import toast from 'react-hot-toast';
import Badge from '../../components/common/Badge';
import UserAvatar from '../../components/common/UserAvatar';
import { formatDate, formatRelativeTime } from '../../utils/date';
import {
  Users,
  FileText,
  CheckCircle,
  Clock,
  Eye,
  MessageSquare,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
  BarChart3,
  UserPlus,
  Sparkles,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

export default function AdminOverview() {
  useDocumentTitle('Platform Administration — InkSpace');
  const { posts, users, comments, getAuthor } = useBlog();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    adminService.getStats()
      .then(setStats)
      .catch((error) => toast.error(error.response?.data?.message || 'Unable to load platform statistics.'));
  }, []);

  const publishedCount = stats?.posts.published ?? posts.filter((post) => post.status === 'published').length;
  const draftCount = stats?.posts.drafts ?? posts.filter((post) => post.status === 'draft').length;
  const hiddenCommentsCount = stats?.comments.hidden ?? comments.filter((comment) => comment.status === 'hidden').length;
  const totalViews = stats?.engagement.totalViews ?? posts.reduce((total, post) => total + (post.views || 0), 0);
  const publishingActivity = useMemo(() => {
    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - (5 - index));
      return date;
    });
    const countByMonth = (records) => months.map((month) =>
      records.filter((record) => {
        const createdAt = new Date(record.createdAt);
        return createdAt.getFullYear() === month.getFullYear() &&
          createdAt.getMonth() === month.getMonth();
      }).length
    );
    const articleCounts = countByMonth(posts);
    const signupCounts = countByMonth(users);
    return months.map((month, index) => ({
      month: month.toLocaleString('en', { month: 'short' }),
      articles: articleCounts[index],
      signups: signupCounts[index],
    }));
  }, [posts, users]);

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="bg-white dark:bg-ink-900 rounded-3xl p-6 sm:p-8 border border-ink-200/80 dark:border-ink-800 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold font-serif-title text-ink-950 dark:text-white">
              Platform Administration
            </h1>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200">
              Superadmin
            </span>
          </div>
          <p className="text-xs text-ink-500 mt-1">
            Global network telemetry, content moderation, and member governance.
          </p>
        </div>

        {hiddenCommentsCount > 0 && (
          <Link
            to="/admin/comments"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-semibold animate-pulse"
          >
            <ShieldAlert className="w-4 h-4 text-amber-600" />
            <span>{hiddenCommentsCount} hidden comments</span>
          </Link>
        )}
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="bg-white dark:bg-ink-900 p-4 rounded-2xl border border-ink-200/80 dark:border-ink-800 shadow-xs">
          <div className="flex items-center justify-between text-ink-400 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Users</span>
            <Users className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-bold font-serif text-ink-900 dark:text-white">
            {stats?.users.total ?? users.length}
          </p>
          <p className="text-[10px] text-ink-400 mt-0.5">Total registered</p>
        </div>

        <div className="bg-white dark:bg-ink-900 p-4 rounded-2xl border border-ink-200/80 dark:border-ink-800 shadow-xs">
          <div className="flex items-center justify-between text-ink-400 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Posts</span>
            <FileText className="w-4 h-4 text-brand-600" />
          </div>
          <p className="text-2xl font-bold font-serif text-ink-900 dark:text-white">
            {stats?.posts.total ?? posts.length}
          </p>
          <p className="text-[10px] text-ink-400 mt-0.5">All stories</p>
        </div>

        <div className="bg-white dark:bg-ink-900 p-4 rounded-2xl border border-ink-200/80 dark:border-ink-800 shadow-xs">
          <div className="flex items-center justify-between text-ink-400 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Published</span>
            <CheckCircle className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-bold font-serif text-ink-900 dark:text-white">
            {publishedCount}
          </p>
          <p className="text-[10px] text-emerald-600 mt-0.5">Publicly live</p>
        </div>

        <div className="bg-white dark:bg-ink-900 p-4 rounded-2xl border border-ink-200/80 dark:border-ink-800 shadow-xs">
          <div className="flex items-center justify-between text-ink-400 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Drafts</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold font-serif text-ink-900 dark:text-white">
            {draftCount}
          </p>
          <p className="text-[10px] text-amber-600 mt-0.5">In progress</p>
        </div>

        <div className="bg-white dark:bg-ink-900 p-4 rounded-2xl border border-ink-200/80 dark:border-ink-800 shadow-xs">
          <div className="flex items-center justify-between text-ink-400 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider">            Hidden</span>
            <MessageSquare className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl font-bold font-serif text-ink-900 dark:text-white">
            {hiddenCommentsCount}
          </p>
          <p className="text-[10px] text-rose-500 mt-0.5">Hidden by moderators</p>
        </div>

        <div className="bg-white dark:bg-ink-900 p-4 rounded-2xl border border-ink-200/80 dark:border-ink-800 shadow-xs">
          <div className="flex items-center justify-between text-ink-400 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Network</span>
            <Eye className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-bold font-serif text-ink-900 dark:text-white">
            {totalViews.toLocaleString()}
          </p>
          <p className="text-[10px] text-ink-400 mt-0.5">Global views</p>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-ink-900 p-6 rounded-3xl border border-ink-200/80 dark:border-ink-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold font-serif-title text-ink-900 dark:text-white">
              Publication Activity (Articles Added)
            </h3>
            <span className="text-[11px] text-ink-400 font-mono">Monthly cumulative</span>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={publishingActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" className="dark:opacity-10" />
                <XAxis dataKey="month" stroke="#888888" fontSize={11} tickLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#18181B',
                    borderRadius: '12px',
                    color: '#fff',
                    border: 'none',
                    fontSize: '11px',
                  }}
                />
                <Bar dataKey="articles" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-ink-900 p-6 rounded-3xl border border-ink-200/80 dark:border-ink-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold font-serif-title text-ink-900 dark:text-white">
              Reader Growth & Registrations
            </h3>
            <span className="text-[11px] text-ink-400 font-mono">New accounts</span>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={publishingActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" className="dark:opacity-10" />
                <XAxis dataKey="month" stroke="#888888" fontSize={11} tickLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#18181B',
                    borderRadius: '12px',
                    color: '#fff',
                    border: 'none',
                    fontSize: '11px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="signups"
                  stroke="#4F46E5"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Two Column Table: Recent Registrations & Recent Global Posts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Registrations */}
        <div className="bg-white dark:bg-ink-900 p-6 rounded-3xl border border-ink-200/80 dark:border-ink-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold font-serif-title text-ink-900 dark:text-white">
              Recent Member Registrations
            </h3>
            <Link
              to="/admin/users"
              className="text-xs font-semibold text-purple-600 hover:text-purple-700 flex items-center gap-1"
            >
              <span>Manage Users</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-ink-100 dark:divide-ink-800 text-xs">
            {users.slice(0, 5).map((u) => (
              <div key={u.id} className="py-2.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <UserAvatar
                    src={u.avatarUrl}
                    alt={u.name}
                    className="w-8 h-8 rounded-full object-cover shrink-0"
                  />
                  <div className="truncate">
                    <p className="font-bold text-ink-900 dark:text-white truncate">
                      {u.name}
                    </p>
                    <p className="text-[11px] text-ink-400 truncate">
                      {u.email}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={u.role} size="xs">
                    {u.role}
                  </Badge>
                  <span className="text-[11px] text-ink-400">
                    {formatDate(u.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Posts across all authors */}
        <div className="bg-white dark:bg-ink-900 p-6 rounded-3xl border border-ink-200/80 dark:border-ink-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold font-serif-title text-ink-900 dark:text-white">
              Recent Submissions & Stories
            </h3>
            <Link
              to="/admin/posts"
              className="text-xs font-semibold text-purple-600 hover:text-purple-700 flex items-center gap-1"
            >
              <span>All Posts</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-ink-100 dark:divide-ink-800 text-xs">
            {posts.slice(0, 5).map((post) => {
              const author = getAuthor(post.authorId);
              return (
                <div key={post.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      to={`/post/${post.slug}`}
                      className="font-bold text-ink-900 dark:text-white hover:text-purple-600 truncate block max-w-xs"
                    >
                      {post.title}
                    </Link>
                    <p className="text-[11px] text-ink-400">
                      By {author.name} • {formatDate(post.publishedAt || post.createdAt)}
                    </p>
                  </div>
                  <Badge variant={post.status} size="xs">
                    {post.status}
                  </Badge>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
