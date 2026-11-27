import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { isValidEmail, getPasswordStrength } from '../../utils/validation';
import GoogleSignInButton from '../../components/auth/GoogleSignInButton';
import {
  AtSign,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  BookOpen,
  PenSquare,
} from 'lucide-react';

export default function RegisterPage() {
  useDocumentTitle('Create Account — InkSpace Dark Edition');
  const { register } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('reader');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const pwdStrength = getPasswordStrength(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanUsername = username.trim().toLowerCase();
    if (!cleanUsername) {
      setError('Username is required');
      return;
    }

    if (cleanUsername.length < 3 || cleanUsername.length > 30 || !/^[a-z0-9_]+$/.test(cleanUsername)) {
      setError('Username must be 3–30 characters using letters, numbers, and underscores only');
      return;
    }

    if (!email || !isValidEmail(email)) {
      setError('Please provide a valid email address');
      return;
    }

    if (!password || password.length < 6 || password.length > 72) {
      setError('Password must be between 6 and 72 characters long');
      return;
    }

    if (!confirmPassword) {
      setError('Confirm password is required');
      return;
    }

    if (password !== confirmPassword) {
      setError('Password and confirm password do not match');
      return;
    }

    setLoading(true);
    try {
      await register({
        username: cleanUsername,
        email,
        password,
        confirmPassword,
        role,
      });
      navigate('/login', {
        state: { registrationComplete: true, email: email.trim().toLowerCase() },
      });
    } catch (err) {
      setError(err.message || err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-10 sm:py-16">
      <div className="bg-[#11141B] rounded-3xl border border-[#272A35] shadow-dark-elevated overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Editorial Decorative Column */}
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
                Membership
              </span>
              <h2 className="text-2xl font-serif-title font-bold text-[#F5F5F7] leading-snug">
                Join a community of thoughtful technologists.
              </h2>
              <p className="mt-3 text-xs sm:text-sm text-[#A1A1AA] leading-relaxed">
                Publish high-impact essays, bookmark deep-dive architectural references, and participate in technical discussions.
              </p>
            </div>
          </div>

          <div className="relative z-10 pt-8 border-t border-[#272A35]/60 mt-8">
            <blockquote className="font-serif italic text-xs text-[#71717A] leading-relaxed">
              "Words and code, published with clarity, craftsmanship, and purpose."
            </blockquote>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h1 className="text-xl font-bold font-serif-title text-[#F5F5F7]">
              Create Your InkSpace Profile
            </h1>
            <p className="mt-1 text-xs text-[#71717A]">
              Fill in your details below to register.
            </p>
          </div>

          {error && (
            <div className="p-3 mb-4 rounded-xl bg-[#FB7185]/10 border border-[#FB7185]/20 text-[#FB7185] text-xs font-medium">
              {error}
            </div>
          )}

          {/* Quick Sign up with Google */}
          <div className="mb-5">
            <GoogleSignInButton
              text="signup_with"
              role={role}
              onSuccess={(userRole) => {
                navigate(userRole === 'author' ? '/dashboard' : '/');
              }}
            />
          </div>

          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#272A35]"></div>
            </div>
            <div className="relative flex justify-center text-[10px] uppercase tracking-wider">
              <span className="bg-[#11141B] px-3 text-[#71717A] font-mono">
                Or register with email
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#A1A1AA] mb-1.5">
                Username
              </label>
              <div className="relative">
                <AtSign className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                  placeholder="e.g. linus_torvalds"
                  maxLength={30}
                  className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-[#272A35] bg-[#0D0F14] text-[#F5F5F7] placeholder-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#A78BFA]"
                />
              </div>
              <p className="mt-1 text-[10px] text-[#71717A] font-mono">3–30 lowercase letters, numbers, or underscores</p>
            </div>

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
                  placeholder="linus@kernel.org"
                  className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-[#272A35] bg-[#0D0F14] text-[#F5F5F7] placeholder-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#A78BFA]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A1A1AA] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password (min. 6 characters)"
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

              {/* Password Strength Meter */}
              {password && (
                <div className="mt-2 space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-[#71717A]">Strength:</span>
                    <span className="font-semibold text-[#A78BFA]">
                      {pwdStrength.label}
                    </span>
                  </div>
                  <div className="w-full bg-[#171B24] h-1.5 rounded-full overflow-hidden border border-[#272A35]">
                    <div
                      className={`h-full transition-all duration-300 ${pwdStrength.color}`}
                      style={{ width: `${(pwdStrength.score / 4) * 100}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A1A1AA] mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full pl-10 pr-10 py-2.5 text-xs rounded-xl border border-[#272A35] bg-[#0D0F14] text-[#F5F5F7] placeholder-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#A78BFA]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="p-1 text-[#71717A] hover:text-[#F5F5F7] absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Account Role Selector */}
            <div>
              <label className="block text-xs font-semibold text-[#A1A1AA] mb-1.5">
                Primary Account Goal
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('reader')}
                  className={`flex items-center gap-2 p-3 rounded-2xl border text-xs font-semibold transition-all ${
                    role === 'reader'
                      ? 'border-[#A78BFA] bg-[#A78BFA]/10 text-white shadow-glow-purple'
                      : 'border-[#272A35] bg-[#0D0F14] text-[#A1A1AA] hover:bg-[#171B24]'
                  }`}
                >
                  <BookOpen className="w-4 h-4 text-[#A78BFA]" />
                  <span>Reader</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('author')}
                  className={`flex items-center gap-2 p-3 rounded-2xl border text-xs font-semibold transition-all ${
                    role === 'author'
                      ? 'border-[#A78BFA] bg-[#A78BFA]/10 text-white shadow-glow-purple'
                      : 'border-[#272A35] bg-[#0D0F14] text-[#A1A1AA] hover:bg-[#171B24]'
                  }`}
                >
                  <PenSquare className="w-4 h-4 text-[#67E8F9]" />
                  <span>Author</span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-semibold text-xs shadow-glow-purple transition-all flex items-center justify-center gap-2 mt-4"
            >
              <span>{loading ? 'Creating profile...' : 'Create Account'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#71717A]">
            Already have an account?{' '}
            <Link to="/login" className="text-[#A78BFA] font-semibold hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
