import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBlog } from '../../contexts/BlogContext';
import { Search, X, ArrowRight, FileText } from 'lucide-react';

export default function SearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const { publishedPosts } = useBlog();
  const navigate = useNavigate();
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
        e.preventDefault();
        onClose(false);
      }
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!isOpen) return null;

  const results = query.trim()
    ? publishedPosts.filter((p) => {
        const q = query.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.categories?.some((c) => c.toLowerCase().includes(q)) ||
          p.tags?.some((t) => t.toLowerCase().includes(q))
        );
      })
    : [];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-[#08090C]/80 backdrop-blur-md animate-fade-in">
      <div className="bg-[#11141B] rounded-3xl max-w-2xl w-full shadow-dark-elevated border border-[#272A35] overflow-hidden">
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#272A35]">
          <Search className="w-5 h-5 text-[#A78BFA]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search stories by architecture, topic, keyword, or author..."
            className="flex-1 bg-transparent text-[#F5F5F7] placeholder-[#71717A] text-sm focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-[#71717A] hover:text-[#F5F5F7]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="text-[11px] font-mono px-2 py-0.5 rounded-lg border border-[#272A35] text-[#71717A] hover:bg-[#171B24]"
          >
            ESC
          </button>
        </div>

        {/* Results or Empty State */}
        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-1.5">
          {query.trim() === '' ? (
            <div className="py-10 text-center text-xs text-[#71717A]">
              Type keywords to search across all published editorial stories.
            </div>
          ) : results.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-semibold text-[#F5F5F7]">
                No matching articles found
              </p>
              <p className="text-xs text-[#71717A] mt-1">
                Try searching for 'systems', 'agents', 'design', or 'Rust'.
              </p>
            </div>
          ) : (
            results.map((post) => (
              <button
                key={post.id}
                onClick={() => {
                  onClose();
                  navigate(`/post/${post.slug}`);
                }}
                className="w-full text-left p-3 rounded-2xl hover:bg-[#171B24] border border-transparent hover:border-[#272A35] flex items-start gap-3.5 transition-all group"
              >
                <div className="w-9 h-9 rounded-xl bg-[#0D0F14] border border-[#272A35] flex items-center justify-center text-[#71717A] group-hover:text-[#A78BFA] shrink-0 mt-0.5">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[10px] font-bold text-[#A78BFA] uppercase tracking-wider font-mono">
                      {post.categories?.[0] || 'Article'}
                    </span>
                  </div>
                  <h4 className="text-xs sm:text-sm font-bold text-[#F5F5F7] truncate group-hover:text-[#A78BFA] transition-colors">
                    {post.title}
                  </h4>
                  <p className="text-[11px] text-[#A1A1AA] line-clamp-1 mt-0.5">
                    {post.excerpt}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#71717A] group-hover:text-[#A78BFA] group-hover:translate-x-1 transition-all self-center shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
