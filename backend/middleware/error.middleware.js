const ApiError = require("../utils/ApiError");

function errorHandler(err, req, res, _next) {
  let error = err;
  
  const statusCode = err.statusCode || 500;
  const response = {
      success: false, 
      statusCode,
      message: error.message || "Internal Server Error",
      ...(error.code && { code : error.code}),
      ...(error.errors?.length > 0 && { errors: error.errors }),
      ...(error.data && { data: error.data }),
      ...(process.env.NODE_ENV === "development" && { stack: error.stack })
  }

  // Log the error for debugging (in production swap with a proper logger)
  console.log(`[ERROR] ${req.method} ${req.originalUrl} — ${error.message}`);
  console.log(error.stack);

  res.status(statusCode).json(response);
}

module.exports = { errorHandler };
