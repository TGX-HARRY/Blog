import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useBlog } from '../../contexts/BlogContext';
import { useAuth } from '../../contexts/AuthContext';
import { formatDate } from '../../utils/date';
import { calculateReadingTime } from '../../utils/readingTime';
import Badge from '../common/Badge';
import UserAvatar from '../common/UserAvatar';
import { Heart, Bookmark, Clock, Eye, Sparkles, ArrowUpRight } from 'lucide-react';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80';

export default function ArticleCard({ post, variant = 'standard' }) {
  const { getAuthor, toggleLike, toggleBookmark } = useBlog();
  const { user } = useAuth();
  const [imgSrc, setImgSrc] = useState(post.coverUrl || FALLBACK_IMAGE);

  const author = getAuthor(post.authorId);
  const readingTime = calculateReadingTime(post.content);
  const isLiked = user && Array.isArray(post.likes) && post.likes.includes(user.id);
  const isBookmarked = user && Array.isArray(post.bookmarks) && post.bookmarks.includes(user.id);
  const likesCount = post.likes?.length || 0;

  if (variant === 'compact') {
    return (
      <article className="group flex gap-4 items-start py-4 border-b border-[#272A35] last:border-0 hover:bg-[#11141B]/40 px-2 rounded-2xl transition-all">
        <Link to={`/post/${post.slug}`} className="shrink-0 w-24 h-20 rounded-xl overflow-hidden bg-[#171B24] border border-[#272A35]">
          <img
            src={imgSrc}
            onError={() => setImgSrc(FALLBACK_IMAGE)}
            alt={post.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            loading="lazy"
          />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {post.categories?.[0] && (
              <span className="text-[10px] font-bold text-[#A78BFA] uppercase tracking-wider font-mono">
                {post.categories[0]}
              </span>
            )}
            <span className="text-[#71717A] text-xs">•</span>
            <span className="text-[#71717A] text-[11px] font-mono">{readingTime.text}</span>
          </div>
          <h4 className="text-xs sm:text-sm font-bold font-serif-title text-[#F5F5F7] line-clamp-2 group-hover:text-[#A78BFA] transition-colors">
            <Link to={`/post/${post.slug}`}>{post.title}</Link>
          </h4>
          <p className="text-[11px] text-[#71717A] mt-1">
            {formatDate(post.publishedAt || post.createdAt)}
          </p>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col bg-[#11141B] rounded-3xl border border-[#272A35] hover:border-[#A78BFA]/50 hover:-translate-y-1.5 shadow-dark-card hover:shadow-glow-purple transition-all duration-300 overflow-hidden">
      {/* Cover image container */}
      <div className="relative aspect-[16/10] overflow-hidden bg-[#0D0F14]">
        <Link to={`/post/${post.slug}`}>
          <img
            src={imgSrc}
            onError={() => setImgSrc(FALLBACK_IMAGE)}
            alt={post.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#11141B] via-transparent to-transparent opacity-80" />
        </Link>

        {/* Categories on top-left */}
        <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5 z-10">
          {post.categories?.slice(0, 2).map((cat) => (
            <Link key={cat} to={`/category/${cat.toLowerCase().replace(/\s+/g, '-')}`}>
              <Badge variant="category" size="xs" className="backdrop-blur-md bg-[#0D0F14]/80">
                {cat}
              </Badge>
            </Link>
          ))}
          {post.featured && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-gradient-to-r from-[#A78BFA] to-[#67E8F9] text-[#08090C] shadow-sm font-mono uppercase tracking-wider">
              <Sparkles className="w-2.5 h-2.5" /> Featured
            </span>
          )}
        </div>

        {/* Action buttons on top-right */}
        <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5 z-10">
          <button
            onClick={(e) => {
              e.preventDefault();
              toggleBookmark(post.id);
            }}
            title={isBookmarked ? 'Remove bookmark' : 'Bookmark article'}
            className={`p-2 rounded-xl backdrop-blur-md transition-all border ${
              isBookmarked
                ? 'bg-[#8B5CF6] text-white border-[#A78BFA]/60 shadow-glow-purple'
                : 'bg-[#0D0F14]/75 text-[#A1A1AA] border-[#272A35] hover:text-[#A78BFA] hover:border-[#A78BFA]/40'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Content body */}
      <div className="flex-1 p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 text-xs text-[#71717A] mb-3 font-mono">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#A78BFA]" /> {readingTime.text}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Eye className="w-3.5 h-3.5 text-[#67E8F9]" /> {post.views || 0}
            </span>
          </div>

          <h3 className="text-xl font-bold font-serif-title text-[#F5F5F7] group-hover:text-[#A78BFA] transition-colors line-clamp-2 leading-snug">
            <Link to={`/post/${post.slug}`} className="flex items-start justify-between gap-2">
              <span>{post.title}</span>
              <ArrowUpRight className="w-4 h-4 shrink-0 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-[#A78BFA] transition-all" />
            </Link>
          </h3>

          <p className="mt-3 text-xs sm:text-sm text-[#A1A1AA] line-clamp-2 leading-relaxed">
            {post.excerpt}
          </p>
        </div>

        {/* Author footer */}
        <div className="mt-6 pt-4 border-t border-[#272A35] flex items-center justify-between">
          <Link
            to={`/author/${author.id}`}
            className="flex items-center gap-2.5 group/author min-w-0"
          >
            <UserAvatar
              src={author.avatarUrl}
              alt={author.name}
              className="w-8 h-8 rounded-full object-cover ring-1 ring-[#272A35] group-hover/author:ring-[#A78BFA] transition-all"
            />
            <div className="truncate">
              <p className="text-xs font-semibold text-[#F5F5F7] group-hover/author:text-[#A78BFA] truncate transition-colors">
                {author.name}
              </p>
              <p className="text-[11px] text-[#71717A]">
                {formatDate(post.publishedAt || post.createdAt)}
              </p>
            </div>
          </Link>

          <button
            onClick={() => toggleLike(post.id)}
            className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border transition-all ${
              isLiked
                ? 'border-[#FB7185]/50 bg-[#FB7185]/10 text-[#FB7185]'
                : 'border-[#272A35] bg-[#171B24]/60 text-[#A1A1AA] hover:border-[#FB7185]/40 hover:text-white'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current text-[#FB7185]' : ''}`} />
            <span className="font-mono text-[11px]">{likesCount}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
