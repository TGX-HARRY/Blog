import React, { useState } from 'react';
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import DemoRoleBanner from '../components/common/DemoRoleBanner';
import {
  Shield,
  FileCheck2,
  Users,
  MessageCircle,
  Sliders,
  ExternalLink,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: '/admin', label: 'Admin Overview', icon: Shield, end: true },
    { to: '/admin/posts', label: 'Manage All Posts', icon: FileCheck2, end: false },
    { to: '/admin/users', label: 'User Directory & Roles', icon: Users, end: false },
    { to: '/admin/comments', label: 'Global Moderation Queue', icon: MessageCircle, end: false },
    { to: '/admin/settings', label: 'Platform Settings', icon: Sliders, end: false },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-ink-50 dark:bg-ink-950 text-ink-900 dark:text-ink-100">
      {/* <DemoRoleBanner /> */}

      {/* Top Admin Bar */}
      <header className="bg-white dark:bg-ink-900 border-b border-ink-200/80 dark:border-ink-800 h-16 flex items-center justify-between px-4 sm:px-6 z-30">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 rounded-xl text-ink-600 hover:bg-ink-100 dark:hover:bg-ink-800"
            aria-label="Toggle Navigation"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-600 flex items-center justify-center text-white font-serif font-black shadow-sm">
              I
            </div>
            <span className="font-serif text-lg font-bold text-ink-900 dark:text-white">
              Ink<span className="text-purple-600">Space</span>
            </span>
            <span className="ml-2 px-2 py-0.5 text-[10px] font-mono uppercase font-bold rounded bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
              Admin Console
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-ink-600 hover:text-purple-600 px-3 py-1.5 rounded-xl border border-ink-200 dark:border-ink-800 hover:bg-white dark:hover:bg-ink-800 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Public Site</span>
          </Link>

          <div className="flex items-center gap-2.5 pl-3 border-l border-ink-200 dark:border-ink-800">
            <img
              src={user?.avatarUrl}
              alt={user?.name}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-purple-500/40"
            />
            <div className="hidden md:block text-left">
              <p className="text-xs font-bold leading-tight truncate max-w-[120px]">
                {user?.name}
              </p>
              <span className="text-[10px] font-bold text-purple-600 uppercase tracking-wider">
                Super Admin
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white dark:bg-ink-900 border-r border-ink-200/80 dark:border-ink-800 flex flex-col justify-between transition-transform duration-300 ease-in-out ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="p-4 space-y-1">
            <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-ink-400 font-mono">
              Administration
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
                    `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-purple-600 text-white shadow-sm shadow-purple-500/20'
                        : 'text-ink-600 dark:text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800 hover:text-ink-900 dark:hover:text-white'
                    }`
                  }
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                </NavLink>
              );
            })}
          </div>

          <div className="p-4 border-t border-ink-100 dark:border-ink-800 space-y-2">
            <Link
              to="/dashboard"
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-ink-100 dark:bg-ink-800 text-ink-700 dark:text-ink-300 font-semibold text-xs hover:bg-ink-200 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-brand-500" />
              <span>Switch to Author Studio</span>
            </Link>

            <button
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors"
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
            className="fixed inset-0 bg-ink-950/40 backdrop-blur-xs z-30 lg:hidden"
          />
        )}

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
