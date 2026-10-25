import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useBlog } from '../../contexts/BlogContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import ArticleCard from '../../components/blog/ArticleCard';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import { Hash, ArrowLeft } from 'lucide-react';

export default function TagPage() {
  const { tag: rawTag } = useParams();
  const { publishedPosts, tags } = useBlog();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const matchedTag = useMemo(() => {
    return tags.find(
      (t) => t.toLowerCase().replace(/\s+/g, '-') === rawTag?.toLowerCase()
    ) || rawTag;
  }, [tags, rawTag]);

  useDocumentTitle(`#${matchedTag} Articles — InkSpace Dark Edition`);

  const filteredPosts = useMemo(() => {
    return publishedPosts.filter((p) =>
      p.tags?.some(
        (t) => t.toLowerCase() === matchedTag?.toLowerCase()
      )
    );
  }, [publishedPosts, matchedTag]);

  const totalPages = Math.ceil(filteredPosts.length / itemsPerPage);
  const paginatedPosts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredPosts.slice(start, start + itemsPerPage);
  }, [filteredPosts, currentPage, itemsPerPage]);

  return (
    <div className="space-y-10">
      {/* Back button */}
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A1A1AA] hover:text-[#A78BFA] transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to All Articles</span>
      </Link>

      {/* Tag Header */}
      <div className="bg-[#11141B] rounded-3xl p-8 border border-[#272A35] shadow-dark-card relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#67E8F9]/5 blur-3xl pointer-events-none" />
        <div className="flex items-center gap-2 text-[#67E8F9] text-xs font-bold uppercase tracking-wider mb-2 font-mono">
          <Hash className="w-4 h-4" />
          <span>Topic Tag</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif-title font-bold text-[#F5F5F7]">
          #{matchedTag}
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-[#A1A1AA]">
          Showing all technical essays, architectures, and reflections tagged with #{matchedTag}.
        </p>
        <div className="mt-4 pt-3 border-t border-[#272A35] text-xs text-[#71717A]">
          <span>
            <strong className="text-[#F5F5F7] font-mono">{filteredPosts.length}</strong> published{' '}
            {filteredPosts.length === 1 ? 'article' : 'articles'}
          </span>
        </div>
      </div>

      {/* Related Tags */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none text-xs">
        <span className="text-[#71717A] font-semibold mr-1 font-mono">Other Tags:</span>
        {tags.slice(0, 12).map((t) => (
          <Link
            key={t}
            to={`/tag/${t.toLowerCase().replace(/\s+/g, '-')}`}
            className={`px-3 py-1 rounded-full border transition-all whitespace-nowrap text-xs font-medium ${
              t.toLowerCase() === matchedTag?.toLowerCase()
                ? 'bg-[#8B5CF6] text-white border-[#A78BFA]/50 shadow-glow-purple'
                : 'border-[#272A35] bg-[#11141B] text-[#A1A1AA] hover:text-white hover:bg-[#171B24]'
            }`}
          >
            #{t}
          </Link>
        ))}
      </div>

      {/* Articles Grid */}
      {filteredPosts.length === 0 ? (
        <EmptyState
          title={`No articles found for #${matchedTag}`}
          description="Check back soon or explore other active tags."
          actionLabel="Explore All Articles"
          onAction={() => (window.location.href = '/explore')}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {paginatedPosts.map((post) => (
              <ArticleCard key={post.id} post={post} />
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => {
              setCurrentPage(page);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </>
      )}
    </div>
  );
}
