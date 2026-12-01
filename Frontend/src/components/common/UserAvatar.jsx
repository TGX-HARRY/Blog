import React, { useState } from 'react';

const escapeXml = (value) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const createFallbackImage = (name) => {
  const initials = (name || 'User')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0] || '')
    .join('')
    .toUpperCase();
  const safeInitials = escapeXml(initials || 'U');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#7c3aed"/><text x="50" y="52" fill="#fff" font-family="Arial,sans-serif" font-size="38" font-weight="600" text-anchor="middle" dominant-baseline="middle">${safeInitials}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

export default function UserAvatar({ src, name, alt, ...props }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const fallbackSrc = createFallbackImage(name || alt);
  const imageSrc = src && src !== failedSrc ? src : fallbackSrc;

  return (
    <img
      {...props}
      src={imageSrc}
      alt={alt || name || 'User'}
      onError={() => setFailedSrc(src)}
    />
  );
}
