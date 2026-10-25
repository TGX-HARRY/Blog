import React from 'react';
import { FileQuestion } from 'lucide-react';

export default function EmptyState({
  icon: Icon = FileQuestion,
  title = 'No items found',
  description = 'Try adjusting your search or filters to find what you are looking for.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-[#272A35] rounded-3xl bg-[#11141B]/60 my-6 backdrop-blur-xs">
      <div className="w-14 h-14 rounded-2xl bg-[#171B24] border border-[#272A35] flex items-center justify-center text-[#A78BFA] mb-4 shadow-dark-card">
        <Icon className="w-7 h-7" />
      </div>
      <h3 className="text-lg font-bold font-serif-title text-[#F5F5F7] mb-2">
        {title}
      </h3>
      <p className="text-xs sm:text-sm text-[#A1A1AA] max-w-md leading-relaxed mb-6">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center justify-center px-4 py-2.5 text-xs font-semibold text-white bg-[#8B5CF6] hover:bg-[#7C3AED] rounded-xl shadow-glow-purple transition-all"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
