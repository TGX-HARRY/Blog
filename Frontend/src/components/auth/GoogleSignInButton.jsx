import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import {
  GOOGLE_CLIENT_ID,
  isGoogleAuthEnabled,
} from '../../utils/googleAuth';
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
 * Uses official Google Identity Services (GSI) and Google OAuth 2.0.
 */
export default function GoogleSignInButton({
  text = 'signin_with', // 'signin_with' | 'signup_with' | 'continue_with'
  onSuccess,
  role = 'reader',
  className = '',
}) {
  const { loginWithGoogle, loginWithGoogleCredential } = useAuth();
  const [loading, setLoading] = useState(false);
  const [gsiRendered, setGsiRendered] = useState(false);
  const googleBtnContainerRef = useRef(null);

  const googleAuthReady = isGoogleAuthEnabled();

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
            setLoading(true);
            try {
              await loginWithGoogleCredential(response.credential, role);
              if (onSuccess) onSuccess();
            } catch (err) {
              toast.error(err.message || 'Google authentication failed');
            } finally {
              setLoading(false);
            }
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
  }, [googleAuthReady, text, onSuccess, role, loginWithGoogleCredential]);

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
              console.warn('Google OAuth token response:', tokenResponse);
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
                // Fetch verified profile directly from Google's OpenID userinfo endpoint
                const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                  headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                });
                if (!res.ok) {
                  throw new Error('Failed to retrieve Google profile details.');
                }
                const profile = await res.json();
                await loginWithGoogle({
                  name: profile.name || profile.given_name || profile.email.split('@')[0],
                  email: profile.email,
                  avatarUrl: profile.picture,
                  googleId: profile.sub,
                  role,
                });
                if (onSuccess) onSuccess();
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

  const buttonLabel =
    text === 'signup_with'
      ? 'Sign up with Google'
      : text === 'continue_with'
      ? 'Continue with Google'
      : 'Sign in with Google';

  return (
    <div className={`w-full ${className}`}>
      {/* Official Google Button Container (Always present in DOM so Google GSI can render into it) */}
      <div
        className={`w-full flex justify-center min-h-[44px] ${
          googleAuthReady && gsiRendered ? 'block' : 'hidden'
        }`}
      >
        <div ref={googleBtnContainerRef} className="w-full flex justify-center" />
      </div>

      {/* Styled Google Branded Button (Visible when official GSI button is loading or as interactive trigger) */}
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
    </div>
  );
}
