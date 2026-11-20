const ApiError = require("../utils/ApiError");

const isValidStatus = (status) =>
  Number.isInteger(status) && status >= 400 && status <= 599;

const normalizeError = (error) => {
  if (error instanceof ApiError) return error;

  if (error?.name === "ValidationError") {
    return new ApiError(400, "Validation failed.", {
      code: "VALIDATION_ERROR",
      errors: Object.values(error.errors || {}).map(({ path, message }) => ({
        field: path,
        message,
      })),
      cause: error,
    });
  }

  if (error?.name === "CastError") {
    return new ApiError(400, "A supplied value is invalid.", {
      code: "INVALID_VALUE",
      errors: [{ field: error.path, message: "Invalid value." }],
      cause: error,
    });
  }

  if (error?.code === 11000) {
    return new ApiError(409, "A record with this value already exists.", {
      code: "DUPLICATE_KEY",
      cause: error,
    });
  }

  if (error?.type === "entity.parse.failed") {
    return new ApiError(400, "Request body contains invalid JSON.", {
      code: "INVALID_JSON",
      cause: error,
    });
  }

  if (error?.type === "entity.too.large") {
    return new ApiError(413, "Request body is too large.", {
      code: "PAYLOAD_TOO_LARGE",
      cause: error,
    });
  }

  if (error?.name === "MulterError") {
    const statusCode = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    return new ApiError(statusCode, error.message, {
      code: error.code,
      cause: error,
    });
  }

  if (isValidStatus(error?.statusCode)) {
    return error;
  }

  return new ApiError(500, "Internal Server Error.", {
    code: "INTERNAL_SERVER_ERROR",
    cause: error,
  });
};

function notFoundHandler(req, _res, next) {
  next(
    new ApiError(404, `Route ${req.method} ${req.originalUrl} was not found.`, {
      code: "ROUTE_NOT_FOUND",
    }),
  );
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  const normalizedError = normalizeError(error);
  const statusCode = normalizedError.statusCode;
  const isClientError = statusCode < 500;
  const response = {
    success: false,
    statusCode,
    message: isClientError ? normalizedError.message : "Internal Server Error.",
    ...(normalizedError.code && { code: normalizedError.code }),
    ...(normalizedError.errors?.length > 0 && {
      errors: normalizedError.errors,
    }),
    ...(normalizedError.data && { data: normalizedError.data }),
    ...(process.env.NODE_ENV === "development" && {
      stack: normalizedError.stack,
    }),
  };

  const log = isClientError ? console.warn : console.error;
  log(
    `[${statusCode}] ${req.method} ${req.originalUrl} - ${normalizedError.message}`,
    ...(isClientError ? [] : [normalizedError.stack]),
  );

  return res.status(statusCode).json(response);
}

module.exports = { errorHandler, notFoundHandler, normalizeError };
