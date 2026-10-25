import React, { useState } from 'react';
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import DemoRoleBanner from '../components/common/DemoRoleBanner';
import {
  LayoutDashboard,
  FileText,
  PenSquare,
  MessageSquare,
  Settings,
  ExternalLink,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/dashboard/posts', label: 'My Articles', icon: FileText, end: true },
    { to: '/dashboard/posts/new', label: 'Write New Post', icon: PenSquare, end: true },
    { to: '/dashboard/comments', label: 'Comments Moderation', icon: MessageSquare, end: true },
    { to: '/dashboard/settings', label: 'Author Settings', icon: Settings, end: true },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#08090C] text-[#F5F5F7] antialiased">
      {/* <DemoRoleBanner /> */}

      {/* Top Mobile/Header Bar */}
      <header className="sticky top-0 z-30 bg-[#0D0F14]/90 backdrop-blur-md border-b border-[#272A35] h-16 flex items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 rounded-xl text-[#A1A1AA] hover:text-[#F5F5F7] hover:bg-[#171B24] border border-[#272A35] transition-colors"
            aria-label="Toggle Sidebar"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#67E8F9] p-[1px] shadow-glow-purple">
              <div className="w-full h-full bg-[#0D0F14] rounded-[11px] flex items-center justify-center group-hover:bg-transparent transition-colors">
                <span className="font-serif font-black text-base italic text-white group-hover:text-black transition-colors leading-none">
                  I
                </span>
              </div>
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-lg font-bold tracking-tight text-[#F5F5F7] leading-none">
                Ink<span className="text-[#A78BFA]">Space</span>
              </span>
            </div>
            <span className="ml-2 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider font-semibold rounded-md bg-[#A78BFA]/10 text-[#A78BFA] border border-[#A78BFA]/20">
              Author Studio
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-[#A1A1AA] hover:text-[#A78BFA] px-3 py-1.5 rounded-lg border border-[#272A35] bg-[#11141B] hover:bg-[#171B24] transition-all"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Public Site</span>
          </Link>

          <div className="flex items-center gap-2.5 pl-3 border-l border-[#272A35]">
            <img
              src={user?.avatarUrl}
              alt={user?.name}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-[#A78BFA]/40"
            />
            <div className="hidden md:block text-left">
              <p className="text-xs font-bold leading-tight truncate max-w-[130px] text-[#F5F5F7]">
                {user?.name}
              </p>
              <p className="text-[10px] text-[#71717A] capitalize font-mono">
                {user?.role}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#0D0F14] border-r border-[#272A35] flex flex-col justify-between transition-transform duration-300 ease-in-out ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="p-4 space-y-1">
            <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-[#71717A] font-mono">
              Editorial Studio
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-[#171B24] text-[#A78BFA] font-semibold border border-[#A78BFA]/25 shadow-sm shadow-[#A78BFA]/10'
                        : 'text-[#A1A1AA] hover:text-[#F5F5F7] hover:bg-[#11141B] border border-transparent'
                    }`
                  }
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                </NavLink>
              );
            })}
          </div>

          <div className="p-4 border-t border-[#272A35] space-y-2.5">
            <Link
              to="/dashboard/posts/new"
              onClick={() => setSidebarOpen(false)}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#6D28D9] text-white font-semibold text-xs shadow-glow-purple transition-all active:scale-[0.98]"
            >
              <PenSquare className="w-4 h-4" />
              <span>Write Story</span>
            </Link>

            <button
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#FB7185] hover:bg-[#FB7185]/10 rounded-xl transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Overlay backdrop for mobile */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-[#08090C]/80 backdrop-blur-sm z-30 lg:hidden"
          />
        )}

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#08090C]">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
