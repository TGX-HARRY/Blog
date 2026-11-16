// server.js – Entry point for the Blog Mock API
// Follows MVC pattern: Routes → Controllers → Services → Models
// All data is in-memory; easy to swap with a real database later.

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
connectDatabase();
const { errorHandler } = require('./middleware/error.middleware');

// ── Import route modules ────────────────────────────────────────────
const postRoutes = require('./routes/postRoutes');
const commentRoutes = require('./routes/commentRoutes');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const healthRoutes = require('./routes/healthRoutes');
const authRoutes = require("./routes/auth.routes");
const cookieParser = require('cookie-parser');

// ── Express app setup ───────────────────────────────────────────────
const app = express();

// Middleware stack
app.use(cors({ origin: config.CORS_ORIGIN }));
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
app.use(errorHandler);

// ── Start server ────────────────────────────────────────────────────
app.listen(config.PORT, () => {
  console.log(`API running at http://localhost:${config.PORT}`);
});
