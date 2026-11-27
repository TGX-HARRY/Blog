import React from 'react';

export default function Badge({ variant = 'default', children, size = 'sm', className = '' }) {
  const sizeClasses = {
    xs: 'text-[10px] px-2 py-0.5',
    sm: 'text-xs px-2.5 py-1',
    md: 'text-sm px-3.5 py-1.5',
  }[size] || 'text-xs px-2.5 py-1';

  const variants = {
    // Post statuses
    published: 'bg-emerald-950/40 text-[#34D399] border border-emerald-800/40 shadow-xs',
    draft: 'bg-amber-950/40 text-[#FBBF24] border border-amber-800/40 shadow-xs',
    scheduled: 'bg-cyan-950/40 text-[#67E8F9] border border-cyan-800/40 shadow-xs',
    'pending approval': 'bg-amber-950/40 text-[#FBBF24] border border-amber-800/40 shadow-xs',
    rejected: 'bg-rose-950/40 text-[#FB7185] border border-rose-800/40 shadow-xs',

    // Comment statuses
    approved: 'bg-emerald-950/40 text-[#34D399] border border-emerald-800/40 shadow-xs',
    visible: 'bg-emerald-950/40 text-[#34D399] border border-emerald-800/40 shadow-xs',
    pending: 'bg-amber-950/40 text-[#FBBF24] border border-amber-800/40 shadow-xs',
    hidden: 'bg-rose-950/40 text-[#FB7185] border border-rose-800/40 shadow-xs',

    // User roles
    admin: 'bg-purple-950/50 text-[#C084FC] border border-purple-800/50 shadow-xs',
    author: 'bg-violet-950/50 text-[#A78BFA] border border-violet-800/50 shadow-xs',
    reader: 'bg-[#171B24] text-[#A1A1AA] border border-[#272A35]',

    // User active/inactive
    active: 'bg-emerald-950/40 text-[#34D399] border border-emerald-800/40',
    inactive: 'bg-[#171B24] text-[#71717A] border border-[#272A35]',
    suspended: 'bg-amber-950/40 text-[#FBBF24] border border-amber-800/40',
    banned: 'bg-rose-950/40 text-[#FB7185] border border-rose-800/40',

    // Category / Tag / Accent
    category: 'bg-[#171B24] text-[#A78BFA] hover:text-white hover:border-[#A78BFA]/50 border border-[#272A35] font-semibold transition-all',
    tag: 'bg-[#11141B] text-[#A1A1AA] hover:text-[#67E8F9] hover:border-[#67E8F9]/40 border border-[#272A35] transition-all',
    featured: 'bg-gradient-to-r from-[#A78BFA]/20 to-[#67E8F9]/20 text-[#A78BFA] border border-[#A78BFA]/40 shadow-xs font-bold',
    default: 'bg-[#171B24] text-[#F5F5F7] border border-[#272A35]',
  };

  const selectedVariant = variants[variant] || variants.default;

  return (
    <span className={`inline-flex items-center gap-1.5 font-medium rounded-full tracking-wide transition-all ${sizeClasses} ${selectedVariant} ${className}`}>
      {children}
    </span>
  );
}
