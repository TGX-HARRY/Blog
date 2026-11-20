const production = process.env.NODE_ENV === "production";
const origins = (process.env.CORS_ORIGIN || (production ? "" : "http://localhost:5173"))
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const config = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.PORT || 4000),
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  CORS_ORIGINS: origins,
  CORS_ORIGIN_CONFIGURED: Boolean(process.env.CORS_ORIGIN?.trim()),
  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:5173",
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  SMTP_HOST: process.env.SMTP_HOST,
  SMTP_PORT: Number(process.env.SMTP_PORT || 587),
  SMTP_USER: process.env.SMTP_USER,
  SMTP_PASSWORD: process.env.SMTP_PASSWORD,
  SMTP_FROM: process.env.SMTP_FROM,
  SMTP_SECURE: process.env.SMTP_SECURE === "true",
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
  MAX_UPLOAD_BYTES: 5 * 1024 * 1024,
  AUTH_COOKIE_SECURE:
    process.env.AUTH_COOKIE_SECURE === "true" || production,
  AUTH_COOKIE_SAME_SITE: (process.env.AUTH_COOKIE_SAME_SITE || "lax").toLowerCase(),
  AUTH_COOKIE_DOMAIN: process.env.AUTH_COOKIE_DOMAIN || undefined,
  TRUST_PROXY: process.env.TRUST_PROXY === "true",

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

const validateRuntimeConfig = () => {
  if (!Number.isInteger(config.PORT) || config.PORT < 1 || config.PORT > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535.");
  }
  if (!config.MONGODB_URI) {
    throw new Error("MONGODB_URI must be configured.");
  }
  if (
    typeof config.JWT_SECRET !== "string" ||
    Buffer.byteLength(config.JWT_SECRET) < 32
  ) {
    throw new Error("JWT_SECRET must contain at least 32 bytes.");
  }
  if (!["strict", "lax", "none"].includes(config.AUTH_COOKIE_SAME_SITE)) {
    throw new Error("AUTH_COOKIE_SAME_SITE must be strict, lax, or none.");
  }
  if (
    config.AUTH_COOKIE_SAME_SITE === "none" &&
    !config.AUTH_COOKIE_SECURE
  ) {
    throw new Error("AUTH_COOKIE_SECURE=true is required with SameSite=None.");
  }
  for (const origin of config.CORS_ORIGINS) {
    let parsedOrigin;
    try {
      parsedOrigin = new URL(origin);
    } catch {
      throw new Error("CORS_ORIGIN must contain valid origins.");
    }
    if (
      !["http:", "https:"].includes(parsedOrigin.protocol) ||
      parsedOrigin.origin !== origin ||
      parsedOrigin.username ||
      parsedOrigin.password
    ) {
      throw new Error("CORS_ORIGIN must contain exact HTTP or HTTPS origins.");
    }
  }
  let frontendUrl;
  try {
    frontendUrl = new URL(config.FRONTEND_URL);
  } catch {
    throw new Error("FRONTEND_URL must be a valid absolute URL.");
  }
  if (
    !["http:", "https:"].includes(frontendUrl.protocol) ||
    frontendUrl.username ||
    frontendUrl.password
  ) {
    throw new Error("FRONTEND_URL must be an HTTP or HTTPS origin.");
  }
  if (
    config.NODE_ENV === "production" &&
    (!config.CORS_ORIGIN_CONFIGURED ||
      config.CORS_ORIGINS.includes("*") ||
      !config.AUTH_COOKIE_SECURE ||
      config.CORS_ORIGINS.some((origin) => !origin.startsWith("https://")) ||
      frontendUrl.protocol !== "https:")
  ) {
    throw new Error(
      "Production requires explicit CORS_ORIGIN values, HTTPS frontend URLs, and secure auth cookies.",
    );
  }
};

module.exports = { ...config, validateRuntimeConfig };
