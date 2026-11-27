import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  GOOGLE_CLIENT_ID,
  isGoogleAuthEnabled,
} from '../../utils/googleAuth';
import apiClient from '../../services/apiClient';
import {
  BookOpen,
  PenSquare,
  CheckCircle2,
  ArrowRight,
  X,
  Sparkles,
  Loader2,
} from 'lucide-react';
import toast from 'react-hot-toast';

/**
 * High-definition multi-color Google 'G' brand logo
 */
function GoogleGIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

/**
 * Sign In / Sign Up with Google Component
 *
 * Designed with InkSpace's premium dark editorial theme:
 * - Ambient gradient rim on hover
 * - Smooth micro-animations
 * - Uses a backend-issued nonce and server-side Google credential verification
 */
export default function GoogleSignInButton({
  text = 'signin_with', // 'signin_with' | 'signup_with' | 'continue_with'
  onSuccess,
  role = 'reader',
  className = '',
}) {
  const { loginWithGoogleCredential } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const nonceRef = useRef(null);

  // Post-OAuth role selection modal state
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [selectedRole, setSelectedRole] = useState(role);
  const [pendingGoogleUser, setPendingGoogleUser] = useState(null);

  const googleAuthReady = isGoogleAuthEnabled();

  /**
   * Processes resolved Google profile details:
   * - If existing user -> logs in directly.
   * - If new user -> opens role selection modal.
   */
  const handleCredential = async (credential, nonce) => {
    try {
      setLoading(true);
      const loggedIn = await loginWithGoogleCredential(credential, role, nonce);
      if (onSuccess) onSuccess(loggedIn.role);
      else if (loggedIn.role === 'admin') navigate('/admin');
      else if (loggedIn.role === 'author') navigate('/dashboard');
      else navigate('/');
    } catch (err) {
      toast.error(err.message || 'Google authentication failed');
    } finally {
      setLoading(false);
    }
  };

  // Initialize Google Identity Services with a short-lived backend challenge.
  useEffect(() => {
    if (!googleAuthReady) return;

    let timer = null;

    let active = true;
    const tryInitGsi = async () => {
      if (!window.google?.accounts?.id) return false;

      try {
        const { data: challenge } = await apiClient.get('/auth/google/nonce');
        if (!active) return true;
        nonceRef.current = challenge.nonce;
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          nonce: challenge.nonce,
          callback: async (response) => {
            if (!response?.credential) return;
            await handleCredential(response.credential, nonceRef.current);
          },
          auto_select: false,
          cancel_on_tap_outside: true,
        });
        return true;
      } catch (error) {
        toast.error(error.response?.data?.message || 'Google sign-in is unavailable.');
        return false;
      }
    };

    const initialize = async () => {
      if (await tryInitGsi()) return;
      let attempts = 0;
      timer = setInterval(() => {
        attempts++;
        tryInitGsi().then((initialized) => {
          if (initialized || attempts > 15) clearInterval(timer);
        });
      }, 300);
    };
    initialize();

    return () => {
      active = false;
      if (timer) clearInterval(timer);
    };
  }, [googleAuthReady, text, role]);

  // Click handler for custom Google button — triggers OAuth2 TokenClient popup
  const handleGoogleClick = async () => {
    if (!googleAuthReady) {
      toast.error('Google Client ID is not configured. Please set VITE_GOOGLE_CLIENT_ID in .env');
      return;
    }

    if (window.google?.accounts?.id?.prompt) {
      setLoading(true);
      try {
        const { data: challenge } = await apiClient.get('/auth/google/nonce');
        nonceRef.current = challenge.nonce;
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          nonce: challenge.nonce,
          callback: async (response) => {
            if (response?.credential) {
              await handleCredential(response.credential, challenge.nonce);
            }
          },
          auto_select: false,
          cancel_on_tap_outside: true,
        });
        window.google.accounts.id.prompt();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Google sign-in is unavailable.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (window.google?.accounts?.oauth2) {
      try {
        setLoading(true);
        const tokenClient = window.google.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: 'email profile openid',
          callback: async (tokenResponse) => {
            if (tokenResponse.error) {
              setLoading(false);
              if (tokenResponse.error === 'popup_closed_by_user') {
                return;
              }
              toast.error(
                `Google OAuth: ${tokenResponse.error}. Ensure http://localhost:5173 is in Authorized JavaScript Origins in Google Cloud Console.`,
                { duration: 5000 }
              );
              return;
            }

            if (tokenResponse.access_token) {
              try {
                const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                  headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                });
                if (!res.ok) {
                  throw new Error('Failed to retrieve Google profile details.');
                }
                await res.json();
                throw new Error('Google sign-in requires an ID token, not an access token.');
              } catch (err) {
                toast.error(err.message || 'Google sign-in failed');
              } finally {
                setLoading(false);
              }
            }
          },
        });

        tokenClient.requestAccessToken({ prompt: 'select_account' });
        return;
      } catch (err) {
        setLoading(false);
        console.warn('OAuth2 Token Client request failed:', err);
      }
    } else if (window.google?.accounts?.id?.prompt) {
      window.google.accounts.id.prompt();
    } else {
      toast.error('Google Sign-In is initializing. Please try again in a moment.');
    }
  };

  /**
   * Finalizes registration once the new user chooses Reader or Author
   */
  const handleConfirmRole = async () => {
    if (!pendingGoogleUser) return;

    setLoading(true);
    try {
      await handleCredential(
        pendingGoogleUser.credential,
        pendingGoogleUser.nonce
      );

      setShowRoleModal(false);

      if (onSuccess) {
        onSuccess(selectedRole);
      } else {
        if (selectedRole === 'author') navigate('/dashboard');
        else navigate('/');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to complete registration');
    } finally {
      setLoading(false);
    }
  };

  const buttonLabel =
    text === 'signup_with'
      ? 'Sign up with Google'
      : text === 'continue_with'
        ? 'Continue with Google'
        : 'Sign in with Google';

  const subtitleLabel =
    text === 'signup_with'
      ? 'Instant profile setup & 1-click access'
      : 'Fast & secure authentication';

  return (
    <div className={`w-full ${className}`}>
      {/* Premium Dark Editorial Google Button */}
      <button
        type="button"
        onClick={handleGoogleClick}
        disabled={loading}
        className="relative w-full group overflow-hidden rounded-2xl p-[1px] transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50 active:scale-[0.985] text-left"
      >
        {/* Ambient Gradient Rim (Glows on Hover) */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#272A35] via-[#3B3F50] to-[#272A35] group-hover:from-[#8B5CF6] group-hover:via-[#A78BFA] group-hover:to-[#67E8F9] transition-all duration-500 opacity-90 group-hover:opacity-100" />

        {/* Button Surface */}
        <div className="relative flex items-center justify-between w-full px-4 sm:px-5 py-3 rounded-[15px] bg-[#0E1117] group-hover:bg-[#121622] transition-colors duration-300 shadow-dark-elevated">
          {/* Left: Google Icon & Typography */}
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#171B24] border border-[#272A35] group-hover:border-[#8B5CF6]/40 flex items-center justify-center p-2 transition-all duration-300 group-hover:shadow-[0_0_14px_rgba(139,92,246,0.25)] shrink-0">
              {loading ? (
                <Loader2 className="w-4 h-4 text-[#A78BFA] animate-spin" />
              ) : (
                <GoogleGIcon className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" />
              )}
            </div>

            <div className="min-w-0">
              <span className="block text-xs font-bold text-[#F5F5F7] tracking-wide group-hover:text-white transition-colors truncate">
                {loading ? 'Connecting with Google...' : buttonLabel}
              </span>
              <span className="block text-[10px] text-[#71717A] font-mono tracking-tight group-hover:text-[#A1A1AA] transition-colors truncate">
                {subtitleLabel}
              </span>
            </div>
          </div>

          {/* Right: Subtle Action Pill */}
          <div className="w-7 h-7 rounded-lg bg-[#171B24]/80 border border-[#272A35] group-hover:border-[#8B5CF6]/40 flex items-center justify-center text-[#71717A] group-hover:text-[#A78BFA] transition-all duration-300 group-hover:translate-x-0.5 shrink-0 ml-2">
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </div>
      </button>

      {/* Post-Signup Role Selection Modal for First-Time Google Users */}
      {showRoleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-[#11141B] border border-[#272A35] rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-dark-elevated relative overflow-hidden">
            {/* Ambient background glows */}
            <div className="absolute -top-20 -right-20 w-48 h-48 bg-[#8B5CF6]/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-[#67E8F9]/10 rounded-full blur-3xl pointer-events-none" />

            {/* Modal Header */}
            <div className="flex items-start justify-between pb-5 border-b border-[#272A35]/80 relative z-10">
              <div className="flex items-center gap-3.5">
                <img
                  src={
                    pendingGoogleUser?.avatarUrl ||
                    `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                      pendingGoogleUser?.name || 'User'
                    )}`
                  }
                  alt={pendingGoogleUser?.name}
                  className="w-11 h-11 rounded-2xl object-cover ring-2 ring-[#8B5CF6]/40 shadow-sm shrink-0"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono uppercase font-bold text-[#A78BFA] tracking-wider">
                      Google Account Connected
                    </span>
                    <Sparkles className="w-3 h-3 text-[#A78BFA]" />
                  </div>
                  <h3 className="text-base font-bold text-[#F5F5F7] font-serif-title">
                    Welcome, {pendingGoogleUser?.name?.split(' ')[0] || 'friend'}!
                  </h3>
                  <p className="text-[11px] text-[#71717A] truncate max-w-[240px]">
                    {pendingGoogleUser?.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowRoleModal(false)}
                className="p-1 rounded-lg text-[#71717A] hover:text-[#F5F5F7] hover:bg-[#171B24] transition-colors"
                title="Cancel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body: Role Selection */}
            <div className="py-6 space-y-3 relative z-10">
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Choose how you would like to participate in the InkSpace community. You can change this anytime later.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {/* Reader Card */}
                <button
                  type="button"
                  onClick={() => setSelectedRole('reader')}
                  className={`p-4 rounded-2xl border text-left transition-all relative flex flex-col justify-between ${selectedRole === 'reader'
                    ? 'border-[#8B5CF6] bg-[#8B5CF6]/10 ring-1 ring-[#8B5CF6] shadow-glow-purple'
                    : 'border-[#272A35] bg-[#0D0F14] hover:bg-[#171B24] text-[#A1A1AA]'
                    }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-9 h-9 rounded-xl bg-[#171B24] border border-[#272A35] flex items-center justify-center">
                        <BookOpen className="w-4 h-4 text-[#A78BFA]" />
                      </div>
                      {selectedRole === 'reader' && (
                        <CheckCircle2 className="w-4 h-4 text-[#A78BFA]" />
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-[#F5F5F7]">
                      Reader
                    </h4>
                    <p className="text-[11px] text-[#71717A] mt-1.5 leading-relaxed">
                      Explore curated developer stories, bookmark deep-dive architectural essays, and join discussions.
                    </p>
                  </div>
                  <span className="inline-block mt-3 text-[9px] font-mono font-semibold uppercase px-2 py-0.5 rounded bg-[#171B24] text-[#A1A1AA] border border-[#272A35] w-fit">
                    Audience & Member
                  </span>
                </button>

                {/* Author Card */}
                <button
                  type="button"
                  onClick={() => setSelectedRole('author')}
                  className={`p-4 rounded-2xl border text-left transition-all relative flex flex-col justify-between ${selectedRole === 'author'
                    ? 'border-[#67E8F9] bg-[#67E8F9]/10 ring-1 ring-[#67E8F9] shadow-glow-cyan'
                    : 'border-[#272A35] bg-[#0D0F14] hover:bg-[#171B24] text-[#A1A1AA]'
                    }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-9 h-9 rounded-xl bg-[#171B24] border border-[#272A35] flex items-center justify-center">
                        <PenSquare className="w-4 h-4 text-[#67E8F9]" />
                      </div>
                      {selectedRole === 'author' && (
                        <CheckCircle2 className="w-4 h-4 text-[#67E8F9]" />
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-[#F5F5F7]">
                      Author
                    </h4>
                    <p className="text-[11px] text-[#71717A] mt-1.5 leading-relaxed">
                      Write and publish technical articles, access the dark author studio, draft posts in Markdown, and manage stories.
                    </p>
                  </div>
                  <span className="inline-block mt-3 text-[9px] font-mono font-semibold uppercase px-2 py-0.5 rounded bg-[#171B24] text-[#A1A1AA] border border-[#272A35] w-fit">
                    Creator Studio Access
                  </span>
                </button>
              </div>
            </div>

            {/* Modal Footer: Confirmation CTA */}
            <div className="pt-2 border-t border-[#272A35]/80 flex flex-col sm:flex-row items-center gap-3 relative z-10">
              <button
                type="button"
                onClick={handleConfirmRole}
                disabled={loading}
                className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#6D28D9] text-white font-semibold text-xs shadow-glow-purple transition-all flex items-center justify-center gap-2"
              >
                <span>
                  {loading
                    ? 'Setting up profile...'
                    : `Complete Sign-Up as ${selectedRole === 'author' ? 'Author' : 'Reader'
                    }`}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setShowRoleModal(false)}
                className="w-full sm:w-auto py-3 px-4 rounded-xl border border-[#272A35] hover:bg-[#171B24] text-xs text-[#71717A] hover:text-[#F5F5F7] transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
