// server.js – Entry point for the Blog API.

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");
const dotenv = require("dotenv");

// Default to "development" if NODE_ENV isn't explicitly set
const env = process.env.NODE_ENV || "development";

// Load .env.development or .env.production (quietly ignored on Render/Vercel where no file exists)
dotenv.config({
  path: path.resolve(__dirname, `.env.${env}`),
});

const config = require("./config");
const { connectDatabase } = require("./config/database");
const {
  errorHandler,
  notFoundHandler,
} = require("./middleware/error.middleware");
const ApiError = require("./utils/ApiError");

// ── Import route modules ────────────────────────────────────────────
const postRoutes = require("./routes/post.routes");
const commentRoutes = require("./routes/comment.routes");
const userRoutes = require("./routes/user.routes");
const adminRoutes = require("./routes/admin.routes");
const uploadRoutes = require("./routes/upload.routes");
const healthRoutes = require("./routes/health.routes");
const authRoutes = require("./routes/auth.routes");
const statsRoutes = require("./routes/stats.routes");
const postService = require("./services/post.service");
const cookieParser = require("cookie-parser");

// ── Express app setup ───────────────────────────────────────────────
const app = express();
const allowedOrigins = config.CORS_ORIGINS;

if (config.TRUST_PROXY) {
  app.set("trust proxy", 1);
}

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(
        new ApiError(403, "Origin is not allowed by CORS.", {
          code: "CORS_ORIGIN_DENIED",
        }),
      );
    },
    credentials: true, // Required for sending/receiving httpOnly cookies & Authorization headers
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-CSRF-Token"],
  }),
);

// Middleware stack
app.use(helmet());
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(morgan("dev"));

// ── Ensure config & DB are initialized (for Vercel serverless & local) ──
let initPromise = null;
const ensureInitialized = async (_req, _res, next) => {
  try {
    if (!initPromise) {
      initPromise = (async () => {
        config.validateRuntimeConfig();
        await connectDatabase();
      })().catch((err) => {
        initPromise = null;
        throw err;
      });
    }
    await initPromise;
    next();
  } catch (error) {
    next(error);
  }
};

app.use("/api", ensureInitialized);

app.use("/api", (req, _res, next) => {
  if (
    ["GET", "HEAD", "OPTIONS"].includes(req.method) ||
    !req.cookies?.accessToken
  ) {
    return next();
  }
  const origin = req.get("origin");
  if (!origin || !allowedOrigins.includes(origin)) {
    return next(
      new ApiError(403, "Request origin is not allowed.", {
        code: "CSRF_ORIGIN_DENIED",
      }),
    );
  }
  return next();
});

// ── Mount routes ────────────────────────────────────────────────────
app.use("/api/posts", postRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api", healthRoutes);

// ── Global error handler (must be registered LAST) ──────────────────
app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async () => {
  config.validateRuntimeConfig();
  await connectDatabase();
  let publishingDuePosts = false;
  const publishDuePosts = async () => {
    if (publishingDuePosts) return;
    publishingDuePosts = true;
    try {
      await postService.publishDuePosts();
    } catch (error) {
      console.error("Scheduled post publication failed.", error);
    } finally {
      publishingDuePosts = false;
    }
  };
  await publishDuePosts();
  const publishTimer = setInterval(publishDuePosts, 60 * 1000);
  publishTimer.unref();
  return app.listen(config.PORT, () => {
    console.log(`API running at http://localhost:${config.PORT}`);
  });
};

if (require.main === module) {
  startServer().catch((error) => {
    const cause = error.cause || error;
    console.error("API startup failed.", cause);
    process.exitCode = 1;
  });
}

module.exports = app;
