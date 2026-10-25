import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useBlog } from '../../contexts/BlogContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import ArticleCard from '../../components/blog/ArticleCard';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import { Layers, ArrowLeft } from 'lucide-react';

const CATEGORY_DESCRIPTIONS = {
  Technology: 'Deep explorations into low-level systems, distributed architectures, database engines, and networking protocols.',
  'Web Development': 'Modern frontend engineering, component models, modern CSS specifications, state management, and web standards.',
  'Artificial Intelligence': 'LLM agent architectures, neural networks, inference quantization, and human-AI collaborative workflows.',
  Design: 'Editorial typography, micro-interactions, Swiss grid designs, design systems, and digital craftsmanship.',
  Productivity: 'Cognitive endurance, asynchronous team coordination, focus protocols, and deep work strategies.',
  Career: 'Engineering leadership reflections, scaling technical organizations, mentorship, and sustainable growth.',
};

export default function CategoryPage() {
  const { category: rawCategory } = useParams();
  const { publishedPosts, categories } = useBlog();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const matchedCategory = useMemo(() => {
    return categories.find(
      (c) => c.toLowerCase().replace(/\s+/g, '-') === rawCategory?.toLowerCase()
    ) || rawCategory;
  }, [categories, rawCategory]);

  useDocumentTitle(`${matchedCategory} Articles — InkSpace Dark Edition`);

  const categoryDescription =
    CATEGORY_DESCRIPTIONS[matchedCategory] ||
    `All essays and deep-dive technical explorations categorized under ${matchedCategory}.`;

  const filteredPosts = useMemo(() => {
    return publishedPosts.filter((p) =>
      p.categories?.some(
        (c) => c.toLowerCase() === matchedCategory?.toLowerCase()
      )
    );
  }, [publishedPosts, matchedCategory]);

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

      {/* Category Hero Header */}
      <div className="bg-[#11141B] rounded-3xl p-8 sm:p-10 border border-[#272A35] shadow-dark-card relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#A78BFA]/5 blur-3xl pointer-events-none" />
        <div className="flex items-center gap-2 text-[#A78BFA] text-xs font-bold uppercase tracking-wider mb-2 font-mono">
          <Layers className="w-4 h-4" />
          <span>Category Publication</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif-title font-bold text-[#F5F5F7]">
          {matchedCategory}
        </h1>
        <p className="mt-3 text-xs sm:text-sm text-[#A1A1AA] max-w-2xl leading-relaxed">
          {categoryDescription}
        </p>

        <div className="mt-6 pt-4 border-t border-[#272A35] flex items-center gap-4 text-xs text-[#71717A]">
          <span>
            <strong className="text-[#F5F5F7] font-mono">{filteredPosts.length}</strong> published{' '}
            {filteredPosts.length === 1 ? 'article' : 'articles'}
          </span>
        </div>
      </div>

      {/* Category Navigation Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none text-xs">
        <span className="text-[#71717A] font-semibold mr-1 font-mono">Other Topics:</span>
        {categories.map((cat) => (
          <Link
            key={cat}
            to={`/category/${cat.toLowerCase().replace(/\s+/g, '-')}`}
            className={`px-3 py-1 rounded-full border transition-all whitespace-nowrap text-xs font-medium ${
              cat.toLowerCase() === matchedCategory?.toLowerCase()
                ? 'bg-[#8B5CF6] text-white border-[#A78BFA]/50 shadow-glow-purple'
                : 'border-[#272A35] bg-[#11141B] text-[#A1A1AA] hover:text-white hover:bg-[#171B24]'
            }`}
          >
            {cat}
          </Link>
        ))}
      </div>

      {/* Articles Grid */}
      {filteredPosts.length === 0 ? (
        <EmptyState
          title={`No articles found in ${matchedCategory}`}
          description="Check back soon or explore other active technical categories on InkSpace."
          actionLabel="Explore All Categories"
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
