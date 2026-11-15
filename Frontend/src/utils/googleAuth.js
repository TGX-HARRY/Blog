/**
 * Google Authentication Utilities
 * Handles Google Identity Services (GSI) credential parsing and configuration.
 */

export const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();

/**
 * Checks whether a valid Google OAuth Client ID is configured.
 */
export function isGoogleAuthEnabled() {
  return Boolean(
    GOOGLE_CLIENT_ID &&
    GOOGLE_CLIENT_ID !== '' &&
    !GOOGLE_CLIENT_ID.includes('YOUR_GOOGLE_CLIENT_ID')
  );
}

/**
 * Decodes a Google JWT ID token payload on the client side without external libraries.
 *
 * @param {string} token - The raw JWT ID token returned by Google Identity Services
 * @returns {object|null} Decoded payload containing sub, email, name, picture, etc.
 */
export function decodeGoogleCredential(token) {
  if (!token || typeof token !== 'string') return null;

  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;

    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );

    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Failed to parse Google JWT credential:', error);
    return null;
  }
}
