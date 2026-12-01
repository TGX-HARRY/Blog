import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useBlog } from '../../contexts/BlogContext';
import { useAuth } from '../../contexts/AuthContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import ArticleCard from '../../components/blog/ArticleCard';
import NewsletterBox from '../../components/blog/NewsletterBox';
import Badge from '../../components/common/Badge';
import UserAvatar from '../../components/common/UserAvatar';
import { formatDate } from '../../utils/date';
import { calculateReadingTime } from '../../utils/readingTime';
import {
  ArrowRight,
  TrendingUp,
  Sparkles,
  BookOpen,
  Compass,
  Layers,
  Clock,
  Eye,
  PenSquare,
  Users,
  ChevronRight,
  ArrowUpRight,
} from 'lucide-react';

export default function HomePage() {
  useDocumentTitle('InkSpace — Premium Dark Editorial Platform & Developer Stories');
  const { publishedPosts, featuredPosts, categories, tags, users, getAuthor } = useBlog();
  const { user, isAuthor } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Hero main featured post
  const heroPost = featuredPosts[0] || publishedPosts[0];
  const heroAuthor = heroPost ? getAuthor(heroPost.authorId) : null;
  const heroReadingTime = heroPost ? calculateReadingTime(heroPost.content) : null;

  // Trending posts sorted by views
  const trendingPosts = [...publishedPosts]
    .sort((a, b) => (b.views || 0) - (a.views || 0))
    .slice(0, 4);

  // Filtered latest posts
  const filteredLatest = (
    selectedCategory === 'All'
      ? publishedPosts
      : publishedPosts.filter((p) => p.categories?.includes(selectedCategory))
  ).slice(0, 6);

  // Contributing authors
  const activeAuthors = users.filter((u) => u.role === 'author' || u.role === 'admin').slice(0, 4);

  return (
    <div className="space-y-20 relative">
      {/* Ambient background glows */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[350px] bg-[#A78BFA]/6 blur-[120px] pointer-events-none rounded-full" />
      <div className="absolute top-80 right-10 w-[500px] h-[350px] bg-[#67E8F9]/5 blur-[120px] pointer-events-none rounded-full" />

      {/* 1. Hero Section (Asymmetric Editorial) */}
      <section className="relative pt-6 pb-14 border-b border-[#272A35]/80">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#171B24] border border-[#272A35] text-[#A78BFA] text-[11px] font-mono font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-[#67E8F9]" />
              <span className="tracking-widest uppercase">IDEAS THAT MOVE THE WEB</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif-title font-bold text-[#F5F5F7] tracking-tight leading-[1.12]">
              Architectural rigor meets{' '}
              <span className="italic font-serif bg-clip-text text-transparent bg-gradient-to-r from-[#A78BFA] via-[#C084FC] to-[#67E8F9]">
                editorial craft
              </span>
              .
            </h1>

            <p className="text-base sm:text-lg text-[#A1A1AA] leading-relaxed max-w-xl">
              A curated dark publication exploring distributed consensus, autonomous AI agent loops, modern CSS specifications, and high-trust engineering leadership.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-semibold text-xs sm:text-sm shadow-glow-purple transition-all hover:gap-3"
              >
                <span>Explore Stories</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              {isAuthor ? (
                <Link
                  to="/dashboard/posts/new"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#11141B] border border-[#272A35] text-[#F5F5F7] font-semibold text-xs sm:text-sm hover:border-[#A78BFA]/50 hover:bg-[#171B24] transition-colors"
                >
                  <PenSquare className="w-4 h-4 text-[#A78BFA]" />
                  <span>Start Writing</span>
                </Link>
              ) : (
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#11141B] border border-[#272A35] text-[#F5F5F7] font-semibold text-xs sm:text-sm hover:border-[#A78BFA]/50 hover:bg-[#171B24] transition-colors"
                >
                  <BookOpen className="w-4 h-4 text-[#A78BFA]" />
                  <span>Join as Reader</span>
                </Link>
              )}
            </div>

            {/* Quick Stats Telemetry */}
            <div className="pt-8 grid grid-cols-3 gap-6 border-t border-[#272A35]/60 max-w-md text-xs">
              <div>
                <p className="text-2xl font-bold font-serif text-[#F5F5F7]">
                  {publishedPosts.length}+
                </p>
                <p className="text-[#71717A] mt-0.5 font-mono text-[11px]">Curated Essays</p>
              </div>
              <div>
                <p className="text-2xl font-bold font-serif text-[#F5F5F7]">
                  14k+
                </p>
                <p className="text-[#71717A] mt-0.5 font-mono text-[11px]">Active Readers</p>
              </div>
              <div>
                <p className="text-2xl font-bold font-serif text-[#F5F5F7]">
                  100%
                </p>
                <p className="text-[#71717A] mt-0.5 font-mono text-[11px]">Independent</p>
              </div>
            </div>
          </div>

          {/* Hero Right: Featured Highlight Card */}
          {heroPost && heroAuthor && (
            <div className="lg:col-span-5">
              <div className="relative group rounded-3xl overflow-hidden bg-[#11141B] border border-[#272A35] hover:border-[#A78BFA]/50 shadow-dark-elevated hover:shadow-glow-purple transition-all duration-300">
                <div className="relative aspect-[16/11] overflow-hidden bg-[#0D0F14]">
                  <img
                    src={heroPost.coverUrl}
                    alt={heroPost.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#11141B] via-transparent to-transparent opacity-90" />
                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-gradient-to-r from-[#A78BFA] to-[#67E8F9] text-[#08090C] text-[10px] font-mono font-bold uppercase tracking-wider shadow-sm flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3" /> Featured Story
                    </span>
                  </div>
                </div>

                <div className="p-7">
                  <div className="flex items-center gap-2 mb-2.5">
                    {heroPost.categories?.[0] && (
                      <span className="text-[10px] font-mono font-bold text-[#A78BFA] uppercase tracking-wider">
                        {heroPost.categories[0]}
                      </span>
                    )}
                    <span className="text-[#71717A]">•</span>
                    <span className="text-xs text-[#71717A] font-mono flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#A78BFA]" /> {heroReadingTime?.text}
                    </span>
                  </div>

                  <h3 className="text-2xl font-bold font-serif-title text-[#F5F5F7] group-hover:text-[#A78BFA] transition-colors line-clamp-2">
                    <Link to={`/post/${heroPost.slug}`}>{heroPost.title}</Link>
                  </h3>

                  <p className="mt-3 text-xs sm:text-sm text-[#A1A1AA] line-clamp-3 leading-relaxed">
                    {heroPost.excerpt}
                  </p>

                  <div className="mt-6 pt-5 border-t border-[#272A35] flex items-center justify-between">
                    <Link
                      to={`/author/${heroAuthor.id}`}
                      className="flex items-center gap-3 min-w-0"
                    >
                      <UserAvatar
                        src={heroAuthor.avatarUrl}
                        alt={heroAuthor.name}
                        className="w-9 h-9 rounded-full object-cover ring-1 ring-[#272A35]"
                      />
                      <div className="truncate">
                        <p className="text-xs font-bold text-[#F5F5F7] truncate">
                          {heroAuthor.name}
                        </p>
                        <p className="text-[11px] text-[#71717A]">
                          {formatDate(heroPost.publishedAt || heroPost.createdAt)}
                        </p>
                      </div>
                    </Link>

                    <Link
                      to={`/post/${heroPost.slug}`}
                      className="text-xs font-bold text-[#A78BFA] hover:text-[#67E8F9] flex items-center gap-1 transition-colors"
                    >
                      <span>Read Story</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. Trending Articles Section */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#11141B] border border-[#272A35] text-[#A78BFA]">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold font-serif-title text-[#F5F5F7]">
              Trending on InkSpace
            </h2>
            <p className="text-xs text-[#71717A]">Most read engineering analyses and perspectives this week</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {trendingPosts.map((post, index) => {
            const author = getAuthor(post.authorId);
            const rt = calculateReadingTime(post.content);
            return (
              <article
                key={post.id}
                className="group flex gap-4 p-5 rounded-3xl bg-[#11141B] border border-[#272A35] hover:border-[#A78BFA]/50 hover:-translate-y-1 shadow-dark-card transition-all"
              >
                <span className="font-serif text-3xl font-black text-[#272A35] group-hover:text-[#A78BFA] transition-colors select-none leading-none">
                  0{index + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <UserAvatar
                      src={author.avatarUrl}
                      alt={author.name}
                      className="w-5 h-5 rounded-full object-cover ring-1 ring-[#272A35]"
                    />
                    <span className="text-xs font-semibold text-[#A1A1AA] truncate">
                      {author.name}
                    </span>
                  </div>
                  <h4 className="text-xs sm:text-sm font-bold font-serif-title text-[#F5F5F7] group-hover:text-[#A78BFA] transition-colors line-clamp-2">
                    <Link to={`/post/${post.slug}`}>{post.title}</Link>
                  </h4>
                  <div className="flex items-center gap-2 text-[11px] text-[#71717A] mt-2.5 font-mono">
                    <span>{formatDate(post.publishedAt || post.createdAt)}</span>
                    <span>•</span>
                    <span>{rt.text}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. Category Filter Chips & Latest Articles */}
      <section className="space-y-8 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#272A35]">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif-title text-[#F5F5F7]">
              Latest Articles
            </h2>
            <p className="text-xs text-[#71717A] mt-1">Explore by technical domain and craft</p>
          </div>

          {/* Category Chips Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
            <button
              onClick={() => setSelectedCategory('All')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === 'All'
                  ? 'bg-[#8B5CF6] text-white shadow-glow-purple border border-[#A78BFA]/50'
                  : 'bg-[#11141B] text-[#A1A1AA] border border-[#272A35] hover:text-white hover:bg-[#171B24]'
              }`}
            >
              All Topics
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-[#8B5CF6] text-white shadow-glow-purple border border-[#A78BFA]/50'
                    : 'bg-[#11141B] text-[#A1A1AA] border border-[#272A35] hover:text-white hover:bg-[#171B24]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Article Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredLatest.map((post) => (
            <ArticleCard key={post.id} post={post} />
          ))}
        </div>

        <div className="text-center pt-4">
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-[#11141B] border border-[#272A35] text-[#F5F5F7] font-semibold text-xs sm:text-sm hover:border-[#A78BFA]/50 hover:bg-[#171B24] shadow-dark-card transition-all"
          >
            <span>Browse All {publishedPosts.length} Articles</span>
            <ArrowRight className="w-4 h-4 text-[#A78BFA]" />
          </Link>
        </div>
      </section>

      {/* 4. Popular Authors Spotlight */}
      <section className="bg-[#11141B] rounded-3xl p-8 sm:p-10 border border-[#272A35] shadow-dark-card space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#171B24] border border-[#272A35] text-[#A78BFA]">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold font-serif-title text-[#F5F5F7]">
                Featured Authors & Contributors
              </h3>
              <p className="text-xs text-[#71717A]">Staff engineers, AI researchers, and design leaders</p>
            </div>
          </div>
          <Link
            to="/explore"
            className="text-xs font-semibold text-[#A78BFA] hover:text-[#67E8F9] flex items-center gap-1 transition-colors"
          >
            <span>View All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {activeAuthors.map((author) => {
            const authorPostCount = publishedPosts.filter((p) => p.authorId === author.id).length;
            return (
              <div
                key={author.id}
                className="p-5 rounded-2xl bg-[#0D0F14] border border-[#272A35] hover:border-[#A78BFA]/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <UserAvatar
                    src={author.avatarUrl}
                    alt={author.name}
                    className="w-12 h-12 rounded-2xl object-cover ring-2 ring-[#272A35] mb-3"
                  />
                  <h4 className="text-sm font-bold text-[#F5F5F7]">
                    {author.name}
                  </h4>
                  <p className="text-[11px] text-[#A78BFA] font-mono mt-0.5 capitalize">
                    {author.role}
                  </p>
                  <p className="text-xs text-[#A1A1AA] line-clamp-2 mt-2 leading-relaxed">
                    {author.bio}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#272A35] flex items-center justify-between text-[11px]">
                  <span className="text-[#71717A] font-mono">{authorPostCount} stories</span>
                  <Link
                    to={`/author/${author.id}`}
                    className="text-[#A78BFA] hover:text-white font-semibold flex items-center gap-0.5"
                  >
                    <span>Profile</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Popular Topics & Tags Cloud */}
      <section className="bg-[#11141B] rounded-3xl p-8 border border-[#272A35] shadow-dark-card">
        <div className="flex items-center gap-2.5 mb-5">
          <Layers className="w-5 h-5 text-[#A78BFA]" />
          <h3 className="text-lg font-bold font-serif-title text-[#F5F5F7]">
            Recommended Topics & Tags
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <Link key={tag} to={`/tag/${tag.toLowerCase().replace(/\s+/g, '-')}`}>
              <Badge variant="tag" size="sm" className="hover:scale-105 transition-transform">
                #{tag}
              </Badge>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. Newsletter Subscription Box */}
      <NewsletterBox />

      {/* 7. Final Call to Action */}
      <section className="text-center py-12 px-6 rounded-3xl bg-gradient-to-b from-[#11141B] to-[#0D0F14] border border-[#272A35] relative overflow-hidden shadow-dark-elevated">
        <div className="relative z-10 max-w-xl mx-auto space-y-4">
          <h3 className="text-2xl sm:text-3xl font-serif-title font-bold text-[#F5F5F7]">
            Ready to share your engineering craft?
          </h3>
          <p className="text-xs sm:text-sm text-[#A1A1AA] leading-relaxed">
            Create an author profile or sign in today and experience our distraction-free Markdown writing studio.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/dashboard/posts/new"
              className="px-6 py-3 rounded-2xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-semibold text-xs sm:text-sm shadow-glow-purple transition-all"
            >
              Open Writing Studio
            </Link>
            <Link
              to="/explore"
              className="px-6 py-3 rounded-2xl bg-[#171B24] border border-[#272A35] text-[#F5F5F7] font-semibold text-xs sm:text-sm hover:bg-[#272A35] transition-colors"
            >
              Browse Full Library
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
