import React, { useState, useEffect } from 'react';
import { extractHeadings } from '../../utils/markdown';
import { ListCollapse, ChevronRight } from 'lucide-react';

export default function TableOfContents({ content = '' }) {
  const headings = extractHeadings(content);
  const [activeId, setActiveId] = useState('');

  useEffect(() => {
    if (!headings.length) return;

    const handleScroll = () => {
      const scrollPosition = window.scrollY + 120;
      for (let i = headings.length - 1; i >= 0; i--) {
        const el = document.getElementById(headings[i].id);
        if (el && el.offsetTop <= scrollPosition) {
          setActiveId(headings[i].id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [headings]);

  if (!headings.length) return null;

  return (
    <div className="bg-[#11141B] rounded-3xl border border-[#272A35] p-5 shadow-dark-card backdrop-blur-md">
      <div className="flex items-center gap-2 text-[10px] font-bold text-[#A78BFA] uppercase tracking-wider mb-3.5 font-mono">
        <ListCollapse className="w-3.5 h-3.5 text-[#A78BFA]" />
        <span>Table of Contents</span>
      </div>

      <nav aria-label="Table of contents" className="space-y-1 text-xs max-h-[65vh] overflow-y-auto pr-1">
        {headings.map((h) => {
          const isActive = activeId === h.id;
          return (
            <a
              key={h.id}
              href={`#${h.id}`}
              onClick={(e) => {
                e.preventDefault();
                const target = document.getElementById(h.id);
                if (target) {
                  target.scrollIntoView({ behavior: 'smooth' });
                  setActiveId(h.id);
                }
              }}
              className={`group flex items-start gap-1.5 py-1 px-2 rounded-lg transition-all ${
                h.level === 3 ? 'pl-4 text-[11px]' : 'text-xs'
              } ${
                isActive
                  ? 'text-[#F5F5F7] bg-[#171B24] font-semibold border-l-2 border-[#A78BFA]'
                  : 'text-[#A1A1AA] hover:text-[#F5F5F7] hover:bg-[#171B24]/40'
              }`}
            >
              <ChevronRight
                className={`w-3 h-3 shrink-0 mt-0.5 transition-transform ${
                  isActive
                    ? 'text-[#A78BFA] rotate-90'
                    : 'text-[#71717A] opacity-0 group-hover:opacity-100'
                }`}
              />
              <span className="line-clamp-2 leading-relaxed">{h.text}</span>
            </a>
          );
        })}
      </nav>
    </div>
  );
}
