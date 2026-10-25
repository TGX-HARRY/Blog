import React from 'react';
import { Link } from 'react-router-dom';
import { useBlog } from '../../contexts/BlogContext';
import { Github, Twitter, Linkedin, Rss, Sparkles } from 'lucide-react';

export default function Footer() {
  const { categories, resetAllData } = useBlog();

  return (
    <footer className="bg-[#08090C] text-[#A1A1AA] border-t border-[#272A35] pt-16 pb-12 mt-24 relative overflow-hidden">
      {/* Subtle background ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-28 bg-[#A78BFA]/5 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-[#272A35]">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#67E8F9] p-[1px] shadow-glow-purple">
                <div className="w-full h-full bg-[#0D0F14] rounded-[11px] flex items-center justify-center">
                  <span className="font-serif font-black text-lg italic text-white leading-none">
                    I
                  </span>
                </div>
              </div>
              <span className="font-serif text-2xl font-bold tracking-tight text-[#F5F5F7] leading-none">
                Ink<span className="text-[#A78BFA]">Space</span>
              </span>
            </Link>
            <p className="text-xs sm:text-sm text-[#71717A] max-w-sm leading-relaxed">
              A curated dark editorial publication dedicated to distributed systems, AI architectures, interface design craft, and engineering leadership.
            </p>
            <div className="flex items-center gap-3 pt-2 text-[#71717A]">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-xl bg-[#11141B] border border-[#272A35] hover:text-[#A78BFA] hover:border-[#A78BFA]/40 transition-colors"
                aria-label="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-xl bg-[#11141B] border border-[#272A35] hover:text-[#A78BFA] hover:border-[#A78BFA]/40 transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-xl bg-[#11141B] border border-[#272A35] hover:text-[#A78BFA] hover:border-[#A78BFA]/40 transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="/sitemap.xml"
                className="p-2 rounded-xl bg-[#11141B] border border-[#272A35] hover:text-[#67E8F9] hover:border-[#67E8F9]/40 transition-colors"
                aria-label="Sitemap XML"
              >
                <Rss className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#F5F5F7] font-mono mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/" className="hover:text-white hover:text-[#A78BFA] transition-colors">
                  Frontpage
                </Link>
              </li>
              <li>
                <Link to="/explore" className="hover:text-white hover:text-[#A78BFA] transition-colors">
                  All Articles
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white hover:text-[#A78BFA] transition-colors">
                  Author Studio
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white hover:text-[#A78BFA] transition-colors">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#F5F5F7] font-mono mb-4">
              Topics
            </h4>
            <ul className="space-y-2.5 text-xs">
              {categories.slice(0, 5).map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/category/${cat.toLowerCase().replace(/\s+/g, '-')}`}
                    className="hover:text-white hover:text-[#A78BFA] transition-colors"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Project Info & Factory Seeds */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#F5F5F7] font-mono mb-4">
              Architecture
            </h4>
            <p className="text-xs text-[#71717A] leading-relaxed mb-3">
              Crafted with React 18, Vite, Tailwind CSS, Recharts, and localStorage persistence.
            </p>
            <button
              onClick={() => {
                if (window.confirm('Reset all demo data back to factory seeds?')) {
                  resetAllData();
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-xl bg-[#11141B] hover:bg-[#171B24] text-[#A1A1AA] hover:text-[#FB7185] border border-[#272A35] transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#A78BFA]" />
              <span>Reset Factory Seeds</span>
            </button>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#71717A] gap-4">
          <p>© {new Date().getFullYear()} InkSpace Premium Dark Edition. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              Engineered with precision for thoughtful developers
            </span>
            <Link to="/explore" className="hover:text-[#A78BFA] transition-colors">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
