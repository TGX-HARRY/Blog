import React, { useState, useMemo } from 'react';
import { useBlog } from '../../contexts/BlogContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useDebounce } from '../../hooks/useDebounce';
import ArticleCard from '../../components/blog/ArticleCard';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import Badge from '../../components/common/Badge';
import { Search, X, Filter, ArrowUpDown } from 'lucide-react';

export default function ExplorePage() {
  useDocumentTitle('Explore Articles — InkSpace Dark Edition');
  const { publishedPosts, categories, tags } = useBlog();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const debouncedSearch = useDebounce(searchTerm, 250);

  // Filter and sort posts
  const filteredPosts = useMemo(() => {
    let result = [...publishedPosts];

    if (debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.content?.toLowerCase().includes(q)
      );
    }

    if (selectedCategory) {
      result = result.filter((p) => p.categories?.includes(selectedCategory));
    }

    if (selectedTag) {
      result = result.filter((p) => p.tags?.includes(selectedTag));
    }

    if (sortBy === 'latest') {
      result.sort((a, b) => new Date(b.publishedAt || b.createdAt) - new Date(a.publishedAt || a.createdAt));
    } else if (sortBy === 'oldest') {
      result.sort((a, b) => new Date(a.publishedAt || a.createdAt) - new Date(b.publishedAt || b.createdAt));
    } else if (sortBy === 'popular') {
      result.sort((a, b) => (b.views || 0) - (a.views || 0));
    }

    return result;
  }, [publishedPosts, debouncedSearch, selectedCategory, selectedTag, sortBy]);

  const totalPages = Math.ceil(filteredPosts.length / itemsPerPage);
  const paginatedPosts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredPosts.slice(start, start + itemsPerPage);
  }, [filteredPosts, currentPage, itemsPerPage]);

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedTag('');
    setSortBy('latest');
    setCurrentPage(1);
  };

  const hasActiveFilters = Boolean(searchTerm || selectedCategory || selectedTag || sortBy !== 'latest');

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="border-b border-[#272A35] pb-6">
        <h1 className="text-3xl sm:text-4xl font-serif-title font-bold text-[#F5F5F7]">
          Explore Articles
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-[#A1A1AA]">
          Discover long-form essays on distributed systems, AI architectures, frontend craft, and product design.
        </p>
      </div>

      {/* Control Bar: Search & Sort */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        {/* Search Input */}
        <div className="relative flex-1 max-w-lg">
          <Search className="w-4 h-4 text-[#A78BFA] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search keywords, systems, protocols, algorithms..."
            className="w-full pl-11 pr-10 py-3 text-xs sm:text-sm rounded-2xl border border-[#272A35] bg-[#11141B] text-[#F5F5F7] placeholder-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#A78BFA] shadow-dark-card"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-[#71717A] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sort & Category Dropdown */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-[#11141B] px-3.5 py-2.5 rounded-2xl border border-[#272A35] shadow-dark-card text-xs">
            <Filter className="w-3.5 h-3.5 text-[#A78BFA]" />
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-transparent font-medium text-[#F5F5F7] focus:outline-none cursor-pointer"
            >
              <option value="" className="bg-[#11141B]">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c} className="bg-[#11141B]">
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 bg-[#11141B] px-3.5 py-2.5 rounded-2xl border border-[#272A35] shadow-dark-card text-xs">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#67E8F9]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent font-medium text-[#F5F5F7] focus:outline-none cursor-pointer"
            >
              <option value="latest" className="bg-[#11141B]">Latest First</option>
              <option value="popular" className="bg-[#11141B]">Most Popular</option>
              <option value="oldest" className="bg-[#11141B]">Oldest First</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="text-xs font-semibold text-[#FB7185] hover:text-[#fb8a9d] px-3 py-2 rounded-xl hover:bg-[#FB7185]/10 border border-[#FB7185]/20 transition-colors"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Tag pills filter */}
      <div className="flex items-center gap-2 flex-wrap text-xs">
        <span className="text-[#71717A] font-semibold mr-1 font-mono">Topic Tag:</span>
        <button
          onClick={() => {
            setSelectedTag('');
            setCurrentPage(1);
          }}
          className={`px-3 py-1 rounded-full border transition-all text-xs font-medium ${
            !selectedTag
              ? 'bg-[#8B5CF6] text-white border-[#A78BFA]/50 shadow-glow-purple'
              : 'border-[#272A35] bg-[#11141B] text-[#A1A1AA] hover:text-white'
          }`}
        >
          All
        </button>
        {tags.slice(0, 10).map((t) => (
          <button
            key={t}
            onClick={() => {
              setSelectedTag(selectedTag === t ? '' : t);
              setCurrentPage(1);
            }}
            className={`px-3 py-1 rounded-full border transition-all text-xs font-medium ${
              selectedTag === t
                ? 'bg-[#8B5CF6] text-white border-[#A78BFA]/50 shadow-glow-purple'
                : 'border-[#272A35] bg-[#11141B] text-[#A1A1AA] hover:text-white hover:border-[#A78BFA]/40'
            }`}
          >
            #{t}
          </button>
        ))}
      </div>

      {/* Result Count and Active Indicators */}
      <div className="flex items-center justify-between text-xs text-[#71717A] pt-2">
        <span>
          Showing <strong className="text-[#F5F5F7] font-mono">{filteredPosts.length}</strong> matching{' '}
          {filteredPosts.length === 1 ? 'article' : 'articles'}
        </span>
        {hasActiveFilters && (
          <div className="flex items-center gap-2">
            {selectedCategory && (
              <Badge variant="category" size="xs">
                Category: {selectedCategory}
              </Badge>
            )}
            {selectedTag && (
              <Badge variant="tag" size="xs">
                Tag: #{selectedTag}
              </Badge>
            )}
          </div>
        )}
      </div>

      {/* Articles Grid or Empty State */}
      {filteredPosts.length === 0 ? (
        <EmptyState
          title="No articles match your criteria"
          description="Try broadening your search term or selecting another category to discover interesting stories."
          actionLabel="Clear All Filters"
          onAction={resetFilters}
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
