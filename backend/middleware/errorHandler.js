// middleware/errorHandler.js
// Centralized error-handling middleware.
// Express recognises a function with 4 parameters as an error handler.

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, _next) {
  // Default to 500 if no status was set
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  // Log the error for debugging (in production swap with a proper logger)
  console.error(`[ERROR] ${req.method} ${req.originalUrl} — ${message}`);

  res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = errorHandler;
