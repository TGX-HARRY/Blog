class ApiError extends Error {
    constructor(
      statusCode,
      message = "Something went wrong.",
      { code = null, errors = [], data = null, cause } = {},
    ) {
      super(message, { cause });
      this.name = this.constructor.name;
      this.statusCode = statusCode;
      this.success = false;
      this.code = code;
      this.errors = errors;
      this.data = data;
      this.isOperational = true;

      Error.captureStackTrace(this, this.constructor);
    }

    toJSON() {
      return {
        success: false,
        statusCode: this.statusCode,
        message: this.message,
        ...(this.code && { code: this.code }),
        ...(this.errors.length > 0 && { errors: this.errors }),
        ...(this.data && { data: this.data }),
      };
    }
}

module.exports = ApiError;