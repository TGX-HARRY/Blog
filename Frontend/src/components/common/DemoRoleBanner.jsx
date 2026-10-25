import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useBlog } from '../../contexts/BlogContext';
import { ShieldCheck, UserCheck, BookOpen, RotateCcw, AlertCircle, Sparkles } from 'lucide-react';

export default function DemoRoleBanner() {
  const { user, switchDemoRole } = useAuth();
  const { resetAllData } = useBlog();

  const roles = [
    { id: 'reader', label: 'Reader', icon: BookOpen, desc: 'Browse, search, like, bookmark & comment' },
    { id: 'author', label: 'Author', icon: UserCheck, desc: 'Full markdown editor & author dashboard' },
    { id: 'admin', label: 'Admin', icon: ShieldCheck, desc: 'Full moderation, user management & site stats' },
  ];

  return (
    <aside aria-label="Demo role selector" className="bg-[#0D0F14] text-[#F5F5F7] border-b border-[#272A35] text-xs py-1.5 px-4 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex items-center gap-1.5 bg-[#A78BFA]/10 text-[#A78BFA] font-semibold px-2 py-0.5 rounded border border-[#A78BFA]/30 uppercase tracking-wider text-[10px]">
            <Sparkles className="w-3 h-3 text-[#A78BFA]" />
            Dark Edition Demo
          </span>
          <span className="text-[#A1A1AA] hidden sm:inline text-xs">
            Role: <strong className="text-white font-medium capitalize">{user?.role || 'Guest'}</strong> ({user?.name || 'Not signed in'})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[#71717A] hidden md:inline text-[11px] font-mono">Switch:</span>
          <div className="flex items-center gap-1 bg-[#11141B] p-0.5 rounded-lg border border-[#272A35]">
            {roles.map((r) => {
              const Icon = r.icon;
              const isActive = user?.role === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => switchDemoRole(r.id)}
                  title={r.desc}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-all text-xs font-semibold ${
                    isActive
                      ? 'bg-[#8B5CF6] text-white shadow-glow-purple'
                      : 'text-[#A1A1AA] hover:text-white hover:bg-[#171B24]'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{r.label}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => {
              if (window.confirm('Reset all demo data (articles, users, comments) back to default seed state?')) {
                resetAllData();
              }
            }}
            title="Reset demo data back to default seeds"
            className="flex items-center gap-1 text-[#71717A] hover:text-[#FB7185] px-2 py-1 rounded-lg hover:bg-[#171B24] transition-colors ml-1 text-xs"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden lg:inline">Reset Seeds</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
