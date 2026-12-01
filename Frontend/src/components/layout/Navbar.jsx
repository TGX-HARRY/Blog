import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useBlog } from '../../contexts/BlogContext';
import UserAvatar from '../common/UserAvatar';
import {
  Compass,
  Search,
  PenSquare,
  Shield,
  LayoutDashboard,
  LogOut,
  User,
  Menu,
  X,
  ChevronDown,
  Layers,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

export default function Navbar({ onOpenSearch }) {
  const { user, isAuthenticated, isAuthor, isAdmin, logout } = useAuth();
  const { categories } = useBlog();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/explore', label: 'Explore' },
  ];

  return (
    <header className="sticky z-40 bg-[#0D0F14]/90 backdrop-blur-md border-b border-[#272A35] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand Logo */}
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#67E8F9] p-[1px] shadow-glow-purple">
              <div className="w-full h-full bg-[#0D0F14] rounded-[11px] flex items-center justify-center group-hover:bg-transparent transition-colors">
                <span className="font-serif font-black text-xl italic text-white group-hover:text-black transition-colors leading-none">
                  I
                </span>
              </div>
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-xl font-bold tracking-tight text-[#F5F5F7] leading-none">
                Ink<span className="text-[#A78BFA]">Space</span>
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 text-xs font-semibold">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `px-3.5 py-1.5 rounded-xl transition-all ${
                    isActive
                      ? 'text-[#F5F5F7] bg-[#171B24] border border-[#272A35]'
                      : 'text-[#A1A1AA] hover:text-[#F5F5F7] hover:bg-[#11141B]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}

            {/* Categories Dropdown */}
            <div className="relative">
              <button
                onClick={() => setCategoriesOpen(!categoriesOpen)}
                onBlur={() => setTimeout(() => setCategoriesOpen(false), 200)}
                className="flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-[#A1A1AA] hover:text-[#F5F5F7] hover:bg-[#11141B] transition-colors"
              >
                <span>Categories</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#71717A]" />
              </button>

              {categoriesOpen && (
                <div className="absolute left-0 mt-2 w-60 bg-[#11141B] rounded-2xl shadow-dark-elevated border border-[#272A35] p-2 z-50 animate-fade-in">
                  <div className="text-[10px] font-bold text-[#71717A] uppercase tracking-wider px-3 py-1.5 font-mono">
                    Publication Topics
                  </div>
                  {categories.map((cat) => (
                    <Link
                      key={cat}
                      to={`/category/${cat.toLowerCase().replace(/\s+/g, '-')}`}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#A1A1AA] hover:text-white hover:bg-[#171B24] rounded-xl transition-colors"
                      onClick={() => setCategoriesOpen(false)}
                    >
                      <Layers className="w-3.5 h-3.5 text-[#A78BFA]" />
                      <span>{cat}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>
        </div>

        {/* Right side: Search, Write, Dashboard, and User menu */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Search Trigger */}
          <button
            onClick={() => {
              if (onOpenSearch) onOpenSearch();
              else navigate('/explore');
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#272A35] bg-[#11141B]/80 text-[#A1A1AA] hover:text-white hover:border-[#3F4354] text-xs transition-colors"
            title="Search articles (/)"
          >
            <Search className="w-3.5 h-3.5 text-[#A78BFA]" />
            <span className="hidden sm:inline">Search stories...</span>
            <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] bg-[#171B24] rounded border border-[#272A35] font-mono text-[#71717A]">
              /
            </kbd>
          </button>

          {/* Author/Admin quick write button */}
          {isAuthor && (
            <Link
              to="/dashboard/posts/new"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#171B24] text-[#A78BFA] hover:text-white hover:bg-[#8B5CF6]/20 border border-[#A78BFA]/30 text-xs font-semibold transition-all shadow-xs"
            >
              <PenSquare className="w-3.5 h-3.5" />
              <span>Write Story</span>
            </Link>
          )}

          {/* User profile dropdown or Sign In */}
          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                onBlur={() => setTimeout(() => setUserDropdownOpen(false), 200)}
                className="flex items-center gap-2 p-1 pl-2.5 rounded-xl border border-[#272A35] bg-[#11141B] hover:bg-[#171B24] hover:border-[#3F4354] transition-colors"
              >
                <span className="text-xs font-semibold text-[#F5F5F7] hidden sm:inline max-w-[110px] truncate">
                  {user.name}
                </span>
                <UserAvatar
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-7 h-7 rounded-lg object-cover ring-1 ring-[#A78BFA]/50"
                />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-[#11141B] rounded-2xl shadow-dark-elevated border border-[#272A35] p-2 z-50 animate-fade-in text-xs">
                  <div className="px-3 py-2.5 border-b border-[#272A35] mb-1">
                    <p className="font-bold text-[#F5F5F7] truncate">
                      {user.name}
                    </p>
                    <p className="text-[11px] text-[#71717A] truncate">
                      {user.email}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                      <span className="uppercase text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-[#A78BFA]/10 text-[#A78BFA] border border-[#A78BFA]/30">
                        Role: {user.role}
                      </span>
                      {user.authProvider === 'google' && (
                        <span className="text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded bg-[#4285F4]/15 text-[#60A5FA] border border-[#4285F4]/30">
                          Google Auth
                        </span>
                      )}
                    </div>
                  </div>

                  {isAuthor && (
                    <Link
                      to="/dashboard"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[#A1A1AA] hover:text-white hover:bg-[#171B24]"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#A78BFA]" />
                      <span>Author Studio</span>
                    </Link>
                  )}

                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[#A1A1AA] hover:text-white hover:bg-[#171B24]"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <Shield className="w-4 h-4 text-[#C084FC]" />
                      <span>Admin Console</span>
                    </Link>
                  )}

                  <Link
                    to={`/author/${user.id}`}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[#A1A1AA] hover:text-white hover:bg-[#171B24]"
                    onClick={() => setUserDropdownOpen(false)}
                  >
                    <User className="w-4 h-4 text-[#71717A]" />
                    <span>Public Profile</span>
                  </Link>

                  <div className="my-1 border-t border-[#272A35]" />

                  <button
                    onClick={() => {
                      logout();
                      setUserDropdownOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[#FB7185] hover:bg-[#FB7185]/10 text-left font-medium"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-1.5 text-xs font-semibold text-[#A1A1AA] hover:text-white hover:bg-[#171B24] rounded-xl transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#8B5CF6] hover:bg-[#7C3AED] rounded-xl shadow-glow-purple transition-all"
              >
                Get Started
              </Link>
            </div>
          )}

          {/* Mobile menu trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-[#A1A1AA] hover:text-white hover:bg-[#171B24]"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#272A35] bg-[#0D0F14] px-4 pt-3 pb-6 space-y-3">
          <NavLink
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-sm font-medium text-[#A1A1AA] hover:text-white hover:bg-[#171B24]"
          >
            Home
          </NavLink>
          <NavLink
            to="/explore"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-sm font-medium text-[#A1A1AA] hover:text-white hover:bg-[#171B24]"
          >
            Explore Articles
          </NavLink>

          <div className="pt-2 border-t border-[#272A35]">
            <p className="text-[10px] font-bold text-[#71717A] uppercase tracking-wider px-3 mb-1 font-mono">
              Categories
            </p>
            <div className="grid grid-cols-2 gap-1">
              {categories.map((cat) => (
                <Link
                  key={cat}
                  to={`/category/${cat.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-1.5 text-xs text-[#A1A1AA] hover:text-[#A78BFA] rounded-lg"
                >
                  {cat}
                </Link>
              ))}
            </div>
          </div>

          {isAuthor && (
            <div className="pt-2 border-t border-[#272A35]">
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-[#A78BFA] bg-[#A78BFA]/10"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Author Studio</span>
              </Link>
            </div>
          )}

          {isAdmin && (
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-[#C084FC] bg-[#C084FC]/10"
            >
              <Shield className="w-4 h-4" />
              <span>Admin Console</span>
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
