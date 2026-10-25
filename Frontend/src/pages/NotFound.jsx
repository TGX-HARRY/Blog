import React from 'react';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Compass, ArrowLeft, Home } from 'lucide-react';

export default function NotFound() {
  useDocumentTitle('404 — Page Not Found | InkSpace');

  return (
    <div className="min-h-[70vh] flex items-center justify-center text-center p-6">
      <div className="max-w-md w-full space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 mx-auto flex items-center justify-center shadow-inner">
          <Compass className="w-10 h-10 animate-pulse" />
        </div>

        <div className="space-y-2">
          <span className="font-mono text-xs font-bold text-brand-600 uppercase tracking-widest">
            Error 404
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif-title font-bold text-ink-950 dark:text-white">
            Lost in the Library
          </h1>
          <p className="text-sm text-ink-600 dark:text-ink-400 leading-relaxed">
            The page, draft, or category you requested does not exist or has been relocated to another corridor.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs shadow-md transition-all"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Return to Frontpage</span>
          </Link>

          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-ink-200 dark:border-ink-700 hover:bg-ink-100 dark:hover:bg-ink-800 text-ink-800 dark:text-ink-200 font-semibold text-xs transition-colors"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Explore Articles</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
