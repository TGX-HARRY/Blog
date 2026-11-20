// config/index.js
// Centralized configuration for the mock API server.
// When moving to production, load these from environment variables or a .env file.

const config = {
  PORT: process.env.PORT || 4000,
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',

  // Pagination defaults
  POSTS_PER_PAGE: 6,
  COMMENTS_PER_PAGE: 10,
  MAX_COMMENTS_PER_PAGE: 50,
  RELATED_POSTS_LIMIT: 3,

  // Site metadata (served by /api/admin/settings)
  SITE_DEFAULTS: {
    siteName: 'InkSpace',
    siteTagline: 'Modern Editorial & Developer Publication',
    siteDescription:
      'A curated publication platform for thoughtful software engineers, designers, and innovators.',
    allowRegistrations: true,
    postsPerPage: 6,
    enableAutoSave: true,
  },
};

module.exports = config;
