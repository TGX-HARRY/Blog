import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import GoogleSignInButton from '../../components/auth/GoogleSignInButton';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
} from 'lucide-react';

export default function LoginPage() {
  useDocumentTitle('Sign In — InkSpace Dark Edition');
  const { login } = useAuth();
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

    if (!email.trim()) {
      setError('Please provide your email or username');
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
                Enter your credentials or continue with Google to access your bookmarks, comments, and author studio.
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
              Enter your credentials to continue.
            </p>
          </div>

          {/* Sign In With Google */}
          <div className="mb-5">
            <GoogleSignInButton
              text="signin_with"
              onSuccess={(userRole) => {
                if (userRole === 'admin') navigate('/admin');
                else if (userRole === 'author') navigate('/dashboard');
                else navigate(from, { replace: true });
              }}
            />
          </div>

          <div className="relative my-4 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#272A35]"></div>
            </div>
            <span className="relative bg-[#11141B] px-3 text-[10px] font-mono uppercase text-[#71717A] tracking-wider">
              Or continue with email
            </span>
          </div>

          {error && (
            <div className="p-3 mb-4 rounded-xl bg-[#FB7185]/10 border border-[#FB7185]/20 text-[#FB7185] text-xs font-medium">
              {error}
            </div>
          )}

          {location.state?.registrationComplete && (
            <div className="p-3 mb-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-medium">
              Account created for {location.state.email}. Verify your email before signing in.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#A1A1AA] mb-1.5">
                Email or Username
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your email or username"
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
