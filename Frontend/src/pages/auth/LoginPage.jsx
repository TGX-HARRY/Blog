import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { isValidEmail } from '../../utils/validation';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldAlert,
  UserCheck,
  ShieldCheck,
  BookOpen,
  Sparkles,
} from 'lucide-react';

export default function LoginPage() {
  useDocumentTitle('Sign In — InkSpace Dark Edition');
  const { login, switchDemoRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !isValidEmail(email)) {
      setError('Please provide a valid email address');
      return;
    }

    if (!password) {
      setError('Please provide your password');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role) => {
    await switchDemoRole(role);
    if (role === 'admin') navigate('/admin');
    else if (role === 'author') navigate('/dashboard');
    else navigate(from, { replace: true });
  };

  return (
    <div className="max-w-4xl mx-auto py-10 sm:py-16">
      <div className="bg-[#11141B] rounded-3xl border border-[#272A35] shadow-dark-elevated overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Decorative Editorial Column (Desktop) */}
        <div className="lg:col-span-5 bg-[#0D0F14] p-8 sm:p-10 border-b lg:border-b-0 lg:border-r border-[#272A35] flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 w-64 h-64 bg-[#A78BFA]/10 blur-3xl pointer-events-none rounded-full" />
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-[#67E8F9]/5 blur-3xl pointer-events-none rounded-full" />

          <div className="relative z-10 space-y-6">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#67E8F9] p-[1px] shadow-glow-purple">
                <div className="w-full h-full bg-[#0D0F14] rounded-[11px] flex items-center justify-center">
                  <span className="font-serif font-black text-lg italic text-white leading-none">
                    I
                  </span>
                </div>
              </div>
              <span className="font-serif text-xl font-bold tracking-tight text-[#F5F5F7] leading-none">
                Ink<span className="text-[#A78BFA]">Space</span>
              </span>
            </Link>

            <div className="pt-6">
              <span className="text-[10px] font-mono uppercase font-bold text-[#A78BFA] tracking-widest block mb-2">
                Editorial Access
              </span>
              <h2 className="text-2xl font-serif-title font-bold text-[#F5F5F7] leading-snug">
                Welcome to the dark editorial study.
              </h2>
              <p className="mt-3 text-xs sm:text-sm text-[#A1A1AA] leading-relaxed">
                Enter your credentials or choose an instant 1-click demo role below to experience the reader, author studio, or admin console.
              </p>
            </div>
          </div>

          <div className="relative z-10 pt-8 border-t border-[#272A35]/60 mt-8">
            <blockquote className="font-serif italic text-xs text-[#71717A] leading-relaxed">
              "Great software architecture is deliberate, elegant, and built to withstand scale."
            </blockquote>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h1 className="text-xl font-bold font-serif-title text-[#F5F5F7]">
              Sign In to Your Account
            </h1>
            <p className="mt-1 text-xs text-[#71717A]">
              Choose an instant demo persona or enter account credentials.
            </p>
          </div>

          {/* 1-Click Demo Logins */}
          <div className="space-y-2 mb-6">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#71717A] font-mono">
              Instant 1-Click Demo Profiles
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleDemoLogin('reader')}
                className="flex flex-col items-center justify-center p-2.5 rounded-2xl border border-[#272A35] bg-[#0D0F14] hover:border-[#A78BFA]/50 hover:bg-[#171B24] transition-all text-xs group"
              >
                <BookOpen className="w-4 h-4 text-[#A78BFA] mb-1 group-hover:scale-110 transition-transform" />
                <span className="font-semibold text-[#F5F5F7]">Reader</span>
                <span className="text-[10px] text-[#71717A]">Jordan M.</span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin('author')}
                className="flex flex-col items-center justify-center p-2.5 rounded-2xl border border-[#272A35] bg-[#0D0F14] hover:border-[#A78BFA]/50 hover:bg-[#171B24] transition-all text-xs group"
              >
                <UserCheck className="w-4 h-4 text-[#67E8F9] mb-1 group-hover:scale-110 transition-transform" />
                <span className="font-semibold text-[#F5F5F7]">Author</span>
                <span className="text-[10px] text-[#71717A]">Marcus C.</span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin('admin')}
                className="flex flex-col items-center justify-center p-2.5 rounded-2xl border border-[#272A35] bg-[#0D0F14] hover:border-[#A78BFA]/50 hover:bg-[#171B24] transition-all text-xs group"
              >
                <ShieldCheck className="w-4 h-4 text-[#C084FC] mb-1 group-hover:scale-110 transition-transform" />
                <span className="font-semibold text-[#F5F5F7]">Admin</span>
                <span className="text-[10px] text-[#71717A]">Elena R.</span>
              </button>
            </div>
          </div>

          <div className="relative flex py-2 items-center mb-6">
            <div className="flex-grow border-t border-[#272A35]" />
            <span className="flex-shrink mx-4 text-[#71717A] text-[10px] uppercase tracking-wider font-mono">
              Or email sign in
            </span>
            <div className="flex-grow border-t border-[#272A35]" />
          </div>

          {error && (
            <div className="p-3 mb-4 rounded-xl bg-[#FB7185]/10 border border-[#FB7185]/20 text-[#FB7185] text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#A1A1AA] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="reader@inkspace.dev"
                  className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-[#272A35] bg-[#0D0F14] text-[#F5F5F7] placeholder-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#A78BFA]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-[#A1A1AA]">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-[11px] text-[#A78BFA] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 text-xs rounded-xl border border-[#272A35] bg-[#0D0F14] text-[#F5F5F7] placeholder-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#A78BFA]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-1 text-[#71717A] hover:text-[#F5F5F7] absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-semibold text-xs shadow-glow-purple transition-all flex items-center justify-center gap-2 mt-2"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#71717A]">
            Don't have an account yet?{' '}
            <Link to="/register" className="text-[#A78BFA] font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
