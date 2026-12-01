import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useBlog } from '../../contexts/BlogContext';
import { useAuth } from '../../contexts/AuthContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useReadingProgress } from '../../hooks/useReadingProgress';
import MarkdownRenderer from '../../components/blog/MarkdownRenderer';
import TableOfContents from '../../components/blog/TableOfContents';
import CommentSection from '../../components/blog/CommentSection';
import ArticleCard from '../../components/blog/ArticleCard';
import Badge from '../../components/common/Badge';
import UserAvatar from '../../components/common/UserAvatar';
import { formatDate } from '../../utils/date';
import { calculateReadingTime } from '../../utils/readingTime';
import { postService } from '../../services/postService';
import {
  Heart,
  Bookmark,
  Share2,
  Copy,
  Clock,
  Eye,
  ArrowLeft,
  ChevronRight,
  Twitter,
  Github,
  Linkedin,
  CheckCircle,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function PostDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const {
    publishedPosts,
    getAuthor,
    toggleLike,
    toggleBookmark,
    incrementViews,
    posts,
  } = useBlog();
  const { user } = useAuth();
  const readingProgress = useReadingProgress();
  const [copiedLink, setCopiedLink] = useState(false);
  const [remotePost, setRemotePost] = useState(null);

  const post = posts.find((p) => p.slug === slug) || remotePost;
  const postId = post?.id;
  const author = post ? getAuthor(post.authorId) : null;
  const readingTime = post ? calculateReadingTime(post.content) : null;

  useDocumentTitle(post ? post.title : 'Article Not Found', post?.excerpt);

  useEffect(() => {
    let active = true;
    const cachedPost = posts.find((item) => item.slug === slug);
    if (cachedPost) {
      setRemotePost(null);
      return () => {
        active = false;
      };
    }

    postService.getPostBySlug(slug)
      .then((result) => {
        if (active) setRemotePost(result);
      })
      .catch((error) => {
        if (active) {
          setRemotePost(null);
          toast.error(error.response?.data?.message || 'Unable to load this article.');
        }
      });
    return () => {
      active = false;
    };
  }, [slug, posts]);

  useEffect(() => {
    if (postId) {
      incrementViews(postId);
      window.scrollTo(0, 0);
    }
  }, [slug, postId, incrementViews]);

  if (!post) {
    return (
      <div className="py-24 text-center max-w-lg mx-auto">
        <h2 className="text-2xl font-bold font-serif-title text-[#F5F5F7] mb-3">
          Article Not Found
        </h2>
        <p className="text-xs sm:text-sm text-[#A1A1AA] mb-6">
          The story you are looking for may have been moved, unpublished, or renamed.
        </p>
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#8B5CF6] text-white font-semibold text-xs shadow-glow-purple"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Browse All Articles</span>
        </Link>
      </div>
    );
  }

  const isLiked = user && Array.isArray(post.likes) && post.likes.includes(user.id);
  const isBookmarked = user && Array.isArray(post.bookmarks) && post.bookmarks.includes(user.id);
  const likesCount = post.likes?.length || 0;

  // Find related articles
  const relatedPosts = publishedPosts
    .filter((p) => p.id !== post.id)
    .filter((p) => {
      const sharesCat = p.categories?.some((c) => post.categories?.includes(c));
      const sharesTag = p.tags?.some((t) => post.tags?.includes(t));
      return sharesCat || sharesTag;
    })
    .slice(0, 3);

  // Share functionality
  const handleShare = async () => {
    const shareData = {
      title: post.title,
      text: post.excerpt,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        if (err.name !== 'AbortError') {
          handleCopyLink();
        }
      }
    } else {
      handleCopyLink();
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    toast.success('Link copied to clipboard!');
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div className="bg-[#08090C] text-[#F5F5F7] min-h-screen">
      {/* 1. Sticky Reading Progress Indicator at top (Violet/Cyan gradient) */}
      <div
        className="fixed top-0 left-0 h-1 bg-gradient-to-r from-[#8B5CF6] via-[#A78BFA] to-[#67E8F9] z-50 transition-all duration-150 ease-out shadow-glow-purple"
        style={{ width: `${readingProgress}%` }}
        role="progressbar"
        aria-valuenow={Math.round(readingProgress)}
        aria-valuemin="0"
        aria-valuemax="100"
      />

      {/* 2. Top Navigation Bar: Breadcrumbs & Back */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#272A35] mb-8 text-xs">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[#A1A1AA]">
          <Link to="/" className="hover:text-[#A78BFA] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#71717A]" />
          {post.categories?.[0] ? (
            <>
              <Link
                to={`/category/${post.categories[0].toLowerCase().replace(/\s+/g, '-')}`}
                className="hover:text-[#A78BFA] transition-colors capitalize"
              >
                {post.categories[0]}
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-[#71717A]" />
            </>
          ) : null}
          <span className="text-[#F5F5F7] font-semibold truncate max-w-[200px] sm:max-w-xs">
            {post.title}
          </span>
        </nav>

        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-[#A1A1AA] hover:text-[#A78BFA] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Articles</span>
        </button>
      </div>

      {/* 3. Article Header */}
      <header className="max-w-4xl mx-auto space-y-6">
        {/* Categories */}
        <div className="flex flex-wrap items-center gap-2">
          {post.categories?.map((cat) => (
            <Link key={cat} to={`/category/${cat.toLowerCase().replace(/\s+/g, '-')}`}>
              <Badge variant="category" size="sm">
                {cat}
              </Badge>
            </Link>
          ))}
          {post.featured && (
            <Badge variant="featured" size="sm">
              <Sparkles className="w-3 h-3 text-[#67E8F9]" /> Featured
            </Badge>
          )}
          {post.status !== 'published' && (
            <Badge variant={post.status} size="sm">
              Status: {post.status.toUpperCase()}
            </Badge>
          )}
        </div>

        {/* Title */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif-title font-bold text-[#F5F5F7] leading-[1.18] tracking-tight">
          {post.title}
        </h1>

        {/* Excerpt Lead */}
        <p className="text-lg sm:text-xl font-serif text-[#A1A1AA] leading-relaxed italic border-l-2 border-[#A78BFA]/50 pl-4 py-1">
          {post.excerpt}
        </p>

        {/* Author byline and article metadata */}
        <div className="pt-4 pb-6 border-y border-[#272A35] flex flex-wrap items-center justify-between gap-4">
          <Link
            to={`/author/${author?.id}`}
            className="flex items-center gap-3.5 group/author"
          >
            <UserAvatar
              src={author?.avatarUrl}
              alt={author?.name}
              className="w-11 h-11 rounded-2xl object-cover ring-1 ring-[#272A35] group-hover/author:ring-[#A78BFA] transition-all"
            />
            <div>
              <p className="text-sm font-bold text-[#F5F5F7] group-hover/author:text-[#A78BFA] transition-colors">
                {author?.name}
              </p>
              <p className="text-xs text-[#71717A] font-mono mt-0.5">
                {formatDate(post.publishedAt || post.createdAt)} • {readingTime?.text}
              </p>
            </div>
          </Link>

          {/* Social & Interaction Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleLike(post.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all ${
                isLiked
                  ? 'bg-[#FB7185]/10 border-[#FB7185]/50 text-[#FB7185]'
                  : 'bg-[#11141B] border-[#272A35] text-[#A1A1AA] hover:text-[#FB7185] hover:border-[#FB7185]/40'
              }`}
              title="Like this article"
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current text-[#FB7185]' : ''}`} />
              <span className="font-mono">{likesCount}</span>
            </button>

            <button
              onClick={() => toggleBookmark(post.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all ${
                isBookmarked
                  ? 'bg-[#8B5CF6]/20 border-[#A78BFA]/50 text-[#A78BFA]'
                  : 'bg-[#11141B] border-[#272A35] text-[#A1A1AA] hover:text-[#A78BFA] hover:border-[#A78BFA]/40'
              }`}
              title="Bookmark story"
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current text-[#A78BFA]' : ''}`} />
              <span className="hidden sm:inline">{isBookmarked ? 'Saved' : 'Save'}</span>
            </button>

            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#272A35] bg-[#11141B] text-[#A1A1AA] hover:text-[#F5F5F7] hover:border-[#A78BFA]/40 text-xs font-semibold transition-all"
              title="Share story"
            >
              <Share2 className="w-4 h-4" />
              <span className="hidden sm:inline">Share</span>
            </button>

            <button
              onClick={handleCopyLink}
              className="p-2 rounded-xl border border-[#272A35] bg-[#11141B] text-[#A1A1AA] hover:text-[#F5F5F7] hover:border-[#A78BFA]/40 transition-all"
              title="Copy link to clipboard"
            >
              {copiedLink ? <CheckCircle className="w-4 h-4 text-[#34D399]" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Cover Image */}
        <div className="rounded-3xl overflow-hidden aspect-[16/9] shadow-dark-elevated border border-[#272A35] bg-[#0D0F14]">
          <img
            src={post.coverUrl}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>
      </header>

      {/* 4. Article Body Grid with Sticky Table of Contents */}
      <div className="max-w-7xl mx-auto mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Main Content Column */}
        <article className="lg:col-span-8 max-w-3xl">
          <MarkdownRenderer content={post.content} />

          {/* Tags cloud */}
          {post.tags?.length > 0 && (
            <div className="mt-12 pt-6 border-t border-[#272A35] flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#71717A] mr-2 font-mono">Article Tags:</span>
              {post.tags.map((tag) => (
                <Link key={tag} to={`/tag/${tag.toLowerCase().replace(/\s+/g, '-')}`}>
                  <Badge variant="tag" size="sm">
                    #{tag}
                  </Badge>
                </Link>
              ))}
            </div>
          )}

          {/* Bottom Like & Share Strip */}
          <div className="mt-8 p-6 sm:p-7 rounded-3xl bg-[#11141B] border border-[#272A35] shadow-dark-card flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-[#F5F5F7]">
                Appreciate this architectural essay?
              </p>
              <p className="text-xs text-[#71717A] mt-0.5">
                Support the author with a like or share with your engineering network.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleLike(post.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isLiked
                    ? 'bg-[#FB7185] text-white shadow-md'
                    : 'bg-[#FB7185]/10 text-[#FB7185] border border-[#FB7185]/30 hover:bg-[#FB7185]/20'
                }`}
              >
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                <span>{isLiked ? 'Liked' : 'Like'} ({likesCount})</span>
              </button>

              <button
                onClick={handleShare}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border border-[#272A35] bg-[#171B24] hover:bg-[#272A35] text-[#F5F5F7] transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </button>
            </div>
          </div>

          {/* Author Biography Box */}
          {author && (
            <div className="mt-10 p-6 sm:p-8 rounded-3xl bg-[#11141B] border border-[#272A35] shadow-dark-card flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <UserAvatar
                src={author.avatarUrl}
                alt={author.name}
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-[#272A35] shrink-0"
              />
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-bold font-serif-title text-[#F5F5F7]">
                    Written by {author.name}
                  </h4>
                  <Link
                    to={`/author/${author.id}`}
                    className="text-xs font-semibold text-[#A78BFA] hover:text-[#67E8F9] flex items-center gap-1 transition-colors"
                  >
                    <span>Author Profile</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <p className="text-xs sm:text-sm text-[#A1A1AA] leading-relaxed">
                  {author.bio}
                </p>
                {author.socialLinks && (
                  <div className="flex items-center gap-3 pt-2 text-[#71717A]">
                    {author.socialLinks.twitter && (
                      <a href={author.socialLinks.twitter} target="_blank" rel="noreferrer" className="hover:text-[#A78BFA] transition-colors">
                        <Twitter className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {author.socialLinks.github && (
                      <a href={author.socialLinks.github} target="_blank" rel="noreferrer" className="hover:text-[#A78BFA] transition-colors">
                        <Github className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {author.socialLinks.linkedin && (
                      <a href={author.socialLinks.linkedin} target="_blank" rel="noreferrer" className="hover:text-[#A78BFA] transition-colors">
                        <Linkedin className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Comments Section */}
          <CommentSection postId={post.id} postAuthorId={post.authorId} />
        </article>

        {/* Sidebar Column: Sticky Table of Contents & Stats */}
        <aside className="lg:col-span-4 space-y-8">
          <div className="sticky top-28 space-y-6">
            <TableOfContents content={post.content} />

            {/* Quick Article Telemetry Card */}
            <div className="p-5 rounded-3xl bg-[#11141B] border border-[#272A35] text-xs text-[#71717A] space-y-3 font-mono shadow-dark-card">
              <div className="flex items-center justify-between">
                <span>Total Views:</span>
                <strong className="text-[#67E8F9]">{post.views || 0}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span>Reading Time:</span>
                <strong className="text-[#A78BFA]">{readingTime?.text}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span>Word Count:</span>
                <strong className="text-[#F5F5F7]">{readingTime?.words} words</strong>
              </div>
              <div className="flex items-center justify-between">
                <span>Published:</span>
                <strong className="text-[#A1A1AA] font-sans">{formatDate(post.publishedAt || post.createdAt)}</strong>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* 5. Related Articles Section */}
      {relatedPosts.length > 0 && (
        <section className="mt-20 pt-12 border-t border-[#272A35]">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-2xl font-bold font-serif-title text-[#F5F5F7]">
                Related Technical Essays
              </h3>
              <p className="text-xs text-[#71717A] mt-1">Deepen your knowledge in this domain</p>
            </div>
            <Link
              to="/explore"
              className="text-xs font-semibold text-[#A78BFA] hover:text-[#67E8F9] flex items-center gap-1 transition-colors"
            >
              <span>Explore All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {relatedPosts.map((related) => (
              <ArticleCard key={related.id} post={related} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
