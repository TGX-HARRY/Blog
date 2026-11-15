import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  GOOGLE_CLIENT_ID,
  isGoogleAuthEnabled,
  decodeGoogleCredential,
} from '../../utils/googleAuth';
import {
  BookOpen,
  PenSquare,
  CheckCircle2,
  ArrowRight,
  X,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';

/**
 * Standard multi-color Google 'G' brand logo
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
 * Sign In / Sign Up with Google Component (Frontend-Only)
 *
 * Flow:
 * - Returning users: Logs in immediately without any questions.
 * - New users: Displays an onboarding modal to choose between "Reader" and "Author"
 *   before finalizing their InkSpace profile.
 */
export default function GoogleSignInButton({
  text = 'signin_with', // 'signin_with' | 'signup_with' | 'continue_with'
  onSuccess,
  role = 'reader',
  className = '',
}) {
  const { loginWithGoogle, checkUserExists } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [gsiRendered, setGsiRendered] = useState(false);
  const googleBtnContainerRef = useRef(null);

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
  const handleGoogleProfileResolved = async (profile) => {
    try {
      setLoading(true);
      const existingUser = await checkUserExists(profile.email);

      if (existingUser) {
        // Returning user: authenticate immediately
        const loggedIn = await loginWithGoogle(profile);
        if (onSuccess) onSuccess(loggedIn.role);
        else {
          if (loggedIn.role === 'admin') navigate('/admin');
          else if (loggedIn.role === 'author') navigate('/dashboard');
          else navigate('/');
        }
      } else {
        // First-time Google user: ask for role
        setPendingGoogleUser(profile);
        setSelectedRole(role || 'reader');
        setShowRoleModal(true);
      }
    } catch (err) {
      toast.error(err.message || 'Google authentication failed');
    } finally {
      setLoading(false);
    }
  };

  // Initialize official Google Identity Services & render Google button
  useEffect(() => {
    if (!googleAuthReady) return;

    let timer = null;

    const tryInitGsi = () => {
      if (!window.google?.accounts?.id) return false;

      try {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async (response) => {
            if (!response?.credential) return;
            const payload = decodeGoogleCredential(response.credential);
            if (!payload?.email) {
              toast.error('Unable to parse Google authentication token.');
              return;
            }
            await handleGoogleProfileResolved({
              name: payload.name || payload.given_name || payload.email.split('@')[0],
              email: payload.email,
              avatarUrl: payload.picture,
              googleId: payload.sub,
            });
          },
          auto_select: false,
          cancel_on_tap_outside: true,
        });

        if (googleBtnContainerRef.current) {
          googleBtnContainerRef.current.innerHTML = '';
          window.google.accounts.id.renderButton(googleBtnContainerRef.current, {
            type: 'standard',
            theme: 'filled_black',
            size: 'large',
            text: text === 'signup_with' ? 'signup_with' : 'signin_with',
            shape: 'rectangular',
            logo_alignment: 'left',
            width: Math.min(Math.max(googleBtnContainerRef.current.offsetWidth || 340, 280), 400),
          });
          setGsiRendered(true);
        }
        return true;
      } catch (e) {
        console.warn('Google GSI initialization notice:', e);
        return false;
      }
    };

    if (!tryInitGsi()) {
      let attempts = 0;
      timer = setInterval(() => {
        attempts++;
        if (tryInitGsi() || attempts > 20) {
          clearInterval(timer);
        }
      }, 250);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [googleAuthReady, text, role]);

  // Click handler for custom Google button — triggers OAuth2 TokenClient popup
  const handleGoogleClick = () => {
    if (!googleAuthReady) {
      toast.error('Google Client ID is not configured. Please set VITE_GOOGLE_CLIENT_ID in .env');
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
                `Google OAuth Error: ${tokenResponse.error}. Check Authorized JavaScript Origins in Google Cloud Console.`,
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
                const profile = await res.json();
                await handleGoogleProfileResolved({
                  name: profile.name || profile.given_name || profile.email.split('@')[0],
                  email: profile.email,
                  avatarUrl: profile.picture,
                  googleId: profile.sub,
                });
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
      await loginWithGoogle({
        ...pendingGoogleUser,
        role: selectedRole,
      });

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

  return (
    <div className={`w-full ${className}`}>
      {/* Official Google Button Container */}
      <div
        className={`w-full flex justify-center min-h-[44px] ${
          googleAuthReady && gsiRendered ? 'block' : 'hidden'
        }`}
      >
        <div ref={googleBtnContainerRef} className="w-full flex justify-center" />
      </div>

      {/* Styled Google Branded Button */}
      {(!googleAuthReady || !gsiRendered) && (
        <button
          type="button"
          onClick={handleGoogleClick}
          disabled={loading}
          className="w-full py-2.5 px-4 rounded-xl border border-[#272A35] bg-[#0D0F14] hover:bg-[#171B24] text-[#F5F5F7] hover:border-[#3F4354] font-medium text-xs transition-all flex items-center justify-center gap-2.5 shadow-xs group"
        >
          <GoogleGIcon className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
          <span>{loading ? 'Connecting with Google...' : buttonLabel}</span>
        </button>
      )}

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
                  className={`p-4 rounded-2xl border text-left transition-all relative flex flex-col justify-between ${
                    selectedRole === 'reader'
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
                  className={`p-4 rounded-2xl border text-left transition-all relative flex flex-col justify-between ${
                    selectedRole === 'author'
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
                    : `Complete Sign-Up as ${
                        selectedRole === 'author' ? 'Author' : 'Reader'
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
