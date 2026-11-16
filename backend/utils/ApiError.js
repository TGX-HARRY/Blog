class ApiError extends Error {
    constructor(statusCode, message = "Something went wrong", 
        {code = null, errors = [], data = null, stack = ""} = {}
    ) {
        super(message);
        this.name = this.constructor.name;
        this.statusCode = statusCode;
        this.success = false;
        this.code = code;
        this.errors = errors;
        this.data = data;
        this.isOperationl = true;

        if (stack) {
            this.stack = stack;
        }
        else {
            Error.captureStackTrace(this, this.constructor);
        }
    }
}

module.exports = ApiError;