import React from 'react';

export function CardSkeleton() {
  return (
    <div className="bg-[#11141B] rounded-3xl border border-[#272A35] p-5 overflow-hidden animate-pulse">
      <div className="w-full h-48 bg-[#171B24] rounded-2xl mb-4" />
      <div className="w-24 h-4 bg-[#171B24] rounded mb-2.5" />
      <div className="w-full h-6 bg-[#171B24] rounded mb-2" />
      <div className="w-3/4 h-6 bg-[#171B24] rounded mb-4" />
      <div className="flex items-center gap-3 pt-3 border-t border-[#272A35]/60">
        <div className="w-8 h-8 rounded-full bg-[#171B24]" />
        <div className="flex-1 space-y-1.5">
          <div className="w-24 h-3 bg-[#171B24] rounded" />
          <div className="w-16 h-2.5 bg-[#171B24]/60 rounded" />
        </div>
      </div>
    </div>
  );
}

export function ArticleSkeleton() {
  return (
    <div className="max-w-3xl mx-auto py-8 animate-pulse space-y-6">
      <div className="w-32 h-6 bg-[#171B24] rounded" />
      <div className="w-full h-12 bg-[#171B24] rounded" />
      <div className="w-5/6 h-12 bg-[#171B24] rounded" />
      <div className="flex items-center gap-4 py-4 border-y border-[#272A35]">
        <div className="w-11 h-11 rounded-full bg-[#171B24]" />
        <div className="space-y-2">
          <div className="w-36 h-4 bg-[#171B24] rounded" />
          <div className="w-24 h-3 bg-[#171B24]/60 rounded" />
        </div>
      </div>
      <div className="w-full h-80 bg-[#171B24] rounded-3xl" />
      <div className="space-y-3">
        <div className="w-full h-4 bg-[#171B24] rounded" />
        <div className="w-full h-4 bg-[#171B24] rounded" />
        <div className="w-4/5 h-4 bg-[#171B24] rounded" />
      </div>
    </div>
  );
}

export function TableRowSkeleton({ cols = 5 }) {
  return (
    <tr className="animate-pulse border-b border-[#272A35]">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="py-4 px-4">
          <div className="h-4 bg-[#171B24] rounded w-full max-w-[120px]" />
        </td>
      ))}
    </tr>
  );
}
