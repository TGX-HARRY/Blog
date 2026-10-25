import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useBlog } from '../../contexts/BlogContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import Badge from '../../components/common/Badge';
import { formatDate, formatRelativeTime } from '../../utils/date';
import {
  FileText,
  CheckCircle,
  FileEdit,
  Clock,
  Eye,
  Heart,
  PenSquare,
  ArrowRight,
  TrendingUp,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

export default function DashboardOverview() {
  useDocumentTitle('Author Studio Overview — InkSpace');
  const { user } = useAuth();
  const { posts, comments } = useBlog();

  // Filter posts belonging to this author
  const authorPosts = posts.filter((p) => p.authorId === user?.id);
  const publishedCount = authorPosts.filter((p) => p.status === 'published').length;
  const draftCount = authorPosts.filter((p) => p.status === 'draft').length;
  const scheduledCount = authorPosts.filter((p) => p.status === 'scheduled').length;
  const totalViews = authorPosts.reduce((acc, p) => acc + (p.views || 0), 0);
  const totalLikes = authorPosts.reduce((acc, p) => acc + (p.likes?.length || 0), 0);

  // Author comments
  const authorPostIds = authorPosts.map((p) => p.id);
  const authorComments = comments
    .filter((c) => authorPostIds.includes(c.postId))
    .slice(0, 5);

  // Mock analytics data for views over the past 7 days
  const analyticsData = [
    { day: 'Mon', views: Math.round(totalViews * 0.08) + 120, reads: 65 },
    { day: 'Tue', views: Math.round(totalViews * 0.12) + 180, reads: 94 },
    { day: 'Wed', views: Math.round(totalViews * 0.18) + 240, reads: 140 },
    { day: 'Thu', views: Math.round(totalViews * 0.15) + 210, reads: 110 },
    { day: 'Fri', views: Math.round(totalViews * 0.22) + 320, reads: 185 },
    { day: 'Sat', views: Math.round(totalViews * 0.14) + 190, reads: 98 },
    { day: 'Sun', views: Math.round(totalViews * 0.11) + 160, reads: 82 },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-[#11141B] rounded-3xl p-6 sm:p-8 border border-[#272A35] shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#8B5CF6]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center gap-5 relative z-10">
          <img
            src={user?.avatarUrl}
            alt={user?.name}
            className="w-16 h-16 rounded-2xl object-cover ring-2 ring-[#A78BFA]/30 shadow-md"
          />
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-bold font-serif text-[#F5F5F7] tracking-tight">
                Welcome back, {user?.name?.split(' ')[0]}
              </h1>
              <span className="text-[10px] font-mono uppercase tracking-wider font-semibold px-2 py-0.5 rounded-md bg-[#A78BFA]/10 text-[#A78BFA] border border-[#A78BFA]/20">
                Author
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1.5">
              Track your publication reach, monitor reader comments, and craft your next story.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 relative z-10 w-full md:w-auto">
          <Link
            to="/dashboard/posts/new"
            className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#6D28D9] text-white font-semibold text-xs shadow-glow-purple transition-all active:scale-[0.98]"
          >
            <PenSquare className="w-4 h-4" />
            <span>Write New Story</span>
          </Link>
          <Link
            to="/dashboard/posts"
            className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#272A35] bg-[#171B24] hover:bg-[#1E2330] text-[#F5F5F7] font-semibold text-xs transition-colors"
          >
            <span>My Articles</span>
          </Link>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="bg-[#11141B] p-4 rounded-2xl border border-[#272A35] transition-all hover:border-[#A78BFA]/40">
          <div className="flex items-center justify-between text-[#71717A] mb-2 font-mono text-[11px]">
            <span className="font-semibold uppercase tracking-wider">Total</span>
            <FileText className="w-4 h-4 text-[#A78BFA]" />
          </div>
          <p className="text-2xl font-bold font-serif text-[#F5F5F7]">
            {authorPosts.length}
          </p>
          <p className="text-[10px] text-[#71717A] mt-0.5 font-mono">All stories</p>
        </div>

        <div className="bg-[#11141B] p-4 rounded-2xl border border-[#272A35] transition-all hover:border-[#34D399]/40">
          <div className="flex items-center justify-between text-[#71717A] mb-2 font-mono text-[11px]">
            <span className="font-semibold uppercase tracking-wider">Live</span>
            <CheckCircle className="w-4 h-4 text-[#34D399]" />
          </div>
          <p className="text-2xl font-bold font-serif text-[#F5F5F7]">
            {publishedCount}
          </p>
          <p className="text-[10px] text-[#34D399] mt-0.5 font-mono">Published</p>
        </div>

        <div className="bg-[#11141B] p-4 rounded-2xl border border-[#272A35] transition-all hover:border-[#FBBF24]/40">
          <div className="flex items-center justify-between text-[#71717A] mb-2 font-mono text-[11px]">
            <span className="font-semibold uppercase tracking-wider">Drafts</span>
            <FileEdit className="w-4 h-4 text-[#FBBF24]" />
          </div>
          <p className="text-2xl font-bold font-serif text-[#F5F5F7]">
            {draftCount}
          </p>
          <p className="text-[10px] text-[#FBBF24] mt-0.5 font-mono">In progress</p>
        </div>

        <div className="bg-[#11141B] p-4 rounded-2xl border border-[#272A35] transition-all hover:border-[#67E8F9]/40">
          <div className="flex items-center justify-between text-[#71717A] mb-2 font-mono text-[11px]">
            <span className="font-semibold uppercase tracking-wider">Queued</span>
            <Clock className="w-4 h-4 text-[#67E8F9]" />
          </div>
          <p className="text-2xl font-bold font-serif text-[#F5F5F7]">
            {scheduledCount}
          </p>
          <p className="text-[10px] text-[#67E8F9] mt-0.5 font-mono">Scheduled</p>
        </div>

        <div className="bg-[#11141B] p-4 rounded-2xl border border-[#272A35] transition-all hover:border-[#A78BFA]/40">
          <div className="flex items-center justify-between text-[#71717A] mb-2 font-mono text-[11px]">
            <span className="font-semibold uppercase tracking-wider">Views</span>
            <Eye className="w-4 h-4 text-[#A78BFA]" />
          </div>
          <p className="text-2xl font-bold font-serif text-[#F5F5F7]">
            {totalViews.toLocaleString()}
          </p>
          <p className="text-[10px] text-[#71717A] mt-0.5 font-mono">Reader impressions</p>
        </div>

        <div className="bg-[#11141B] p-4 rounded-2xl border border-[#272A35] transition-all hover:border-[#FB7185]/40">
          <div className="flex items-center justify-between text-[#71717A] mb-2 font-mono text-[11px]">
            <span className="font-semibold uppercase tracking-wider">Likes</span>
            <Heart className="w-4 h-4 text-[#FB7185]" />
          </div>
          <p className="text-2xl font-bold font-serif text-[#F5F5F7]">
            {totalLikes}
          </p>
          <p className="text-[10px] text-[#FB7185] mt-0.5 font-mono">Appreciations</p>
        </div>
      </div>

      {/* Views Over Time Analytics Chart */}
      <div className="bg-[#11141B] p-6 sm:p-7 rounded-3xl border border-[#272A35] shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#A78BFA]/10 flex items-center justify-center text-[#A78BFA] border border-[#A78BFA]/20">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold font-serif text-[#F5F5F7]">
                Reader Engagement Dynamics
              </h3>
              <p className="text-xs text-[#71717A]">
                Daily views and story read completions over the past 7 days
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="flex items-center gap-1.5 text-[#A78BFA]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#A78BFA]" />
              Views
            </span>
            <span className="flex items-center gap-1.5 text-[#67E8F9]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#67E8F9]" />
              Reads
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={analyticsData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#A78BFA" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#A78BFA" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="colorReads" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#67E8F9" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#67E8F9" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#272A35" />
              <XAxis dataKey="day" stroke="#71717A" fontSize={11} tickLine={false} fontFamily="JetBrains Mono" />
              <YAxis stroke="#71717A" fontSize={11} tickLine={false} fontFamily="JetBrains Mono" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#171B24',
                  borderColor: '#272A35',
                  borderRadius: '12px',
                  color: '#F5F5F7',
                  fontSize: '12px',
                  boxShadow: '0 10px 25px -5px rgba(0,0,0,0.6)',
                }}
              />
              <Area
                type="monotone"
                dataKey="views"
                name="Article Views"
                stroke="#A78BFA"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorViews)"
              />
              <Area
                type="monotone"
                dataKey="reads"
                name="Completions"
                stroke="#67E8F9"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorReads)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Two Column Section: Recent Posts Table & Recent Comments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Posts Column */}
        <div className="lg:col-span-8 bg-[#11141B] rounded-3xl p-6 border border-[#272A35]">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-bold font-serif text-[#F5F5F7]">
              Recent Articles
            </h3>
            <Link
              to="/dashboard/posts"
              className="text-xs font-semibold text-[#A78BFA] hover:text-[#C4B5FD] flex items-center gap-1 transition-colors"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#272A35] text-[#71717A] font-mono uppercase text-[10px] tracking-wider">
                  <th className="pb-3 font-semibold">Story</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Metrics</th>
                  <th className="pb-3 font-semibold">Date</th>
                  <th className="pb-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#272A35]/60">
                {authorPosts.slice(0, 5).map((post) => (
                  <tr key={post.id} className="hover:bg-[#171B24]/50 transition-colors">
                    <td className="py-3.5 pr-3">
                      <div className="font-semibold text-[#F5F5F7] truncate max-w-[240px]">
                        {post.title}
                      </div>
                      <span className="text-[10px] text-[#71717A] font-mono">
                        {post.categories?.[0] || 'General'}
                      </span>
                    </td>
                    <td className="py-3.5">
                      <Badge variant={post.status} size="xs">
                        {post.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 text-[#A1A1AA] font-mono text-[11px]">
                      <span className="flex items-center gap-2">
                        <span>{post.views || 0} views</span>
                        <span className="text-[#272A35]">•</span>
                        <span>{post.likes?.length || 0} likes</span>
                      </span>
                    </td>
                    <td className="py-3.5 text-[#71717A] font-mono text-[11px]">
                      {formatDate(post.publishedAt || post.createdAt)}
                    </td>
                    <td className="py-3.5 text-right">
                      <Link
                        to={`/dashboard/posts/${post.id}/edit`}
                        className="text-xs font-semibold text-[#A78BFA] hover:text-[#C4B5FD] transition-colors"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Comments Column */}
        <div className="lg:col-span-4 bg-[#11141B] rounded-3xl p-6 border border-[#272A35]">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-bold font-serif text-[#F5F5F7]">
              Recent Discussions
            </h3>
            <Link
              to="/dashboard/comments"
              className="text-xs font-semibold text-[#A78BFA] hover:text-[#C4B5FD] flex items-center gap-1 transition-colors"
            >
              <span>Manage</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {authorComments.length === 0 ? (
              <p className="text-xs text-[#71717A] py-8 text-center font-mono">
                No reader comments received yet.
              </p>
            ) : (
              authorComments.map((comm) => (
                <div
                  key={comm.id}
                  className="p-3.5 rounded-2xl bg-[#171B24] border border-[#272A35] text-xs transition-colors hover:border-[#A78BFA]/30"
                >
                  <p className="text-[#A1A1AA] line-clamp-2 leading-relaxed italic">
                    "{comm.body}"
                  </p>
                  <div className="mt-2.5 flex items-center justify-between text-[10px] text-[#71717A] font-mono">
                    <span>{formatRelativeTime(comm.createdAt)}</span>
                    <Badge variant={comm.status} size="xs">
                      {comm.status}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
