// utils/slugify.js
// Converts a title string into a URL-friendly slug.
// Mirrors the frontend slugify utility for consistency.

function slugify(text) {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')  // strip diacritics
    .replace(/[^a-z0-9 -]/g, '')     // remove invalid chars
    .replace(/\s+/g, '-')            // spaces -> hyphens
    .replace(/-+/g, '-')             // collapse multiple hyphens
    .replace(/^-+/, '')              // trim leading hyphens
    .replace(/-+$/, '');             // trim trailing hyphens
}

module.exports = slugify;
