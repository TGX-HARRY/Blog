// server.js – Entry point for the Blog API.

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require("path");
const dotenv = require("dotenv");

// Default to "development" if NODE_ENV isn't explicitly set
const env = process.env.NODE_ENV || "development";

// Load .env.development or .env.production (quietly ignored on Render where no file exists)
dotenv.config({
  path: path.resolve(__dirname, `.env.${env}`),
});

const config = require('./config');
const {connectDatabase} = require("./config/database");
const {
  errorHandler,
  notFoundHandler,
} = require('./middleware/error.middleware');
const ApiError = require("./utils/ApiError");

// ── Import route modules ────────────────────────────────────────────
const postRoutes = require('./routes/post.routes');
const commentRoutes = require('./routes/comment.routes');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const healthRoutes = require('./routes/healthRoutes');
const authRoutes = require("./routes/auth.routes");
const cookieParser = require('cookie-parser');

// ── Express app setup ───────────────────────────────────────────────
const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (Postman, curl, mobile apps, server-to-server)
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
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
// Middleware stack
app.use(express.json());
app.use(cookieParser())
app.use(morgan('dev'));

// ── Mount routes ────────────────────────────────────────────────────
app.use('/api/posts', postRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/auth', authRoutes);
app.use('/api', healthRoutes);

// ── Global error handler (must be registered LAST) ──────────────────
app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async () => {
  await connectDatabase();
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
