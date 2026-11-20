const mongoose = require("mongoose");
const User = require("../models/user.model");
const RevokedAccessToken = require("../models/revokedAccessToken.model");
const ApiError = require("../utils/ApiError");
const { asyncHandler } = require("../utils/AsyncHandler");
const { verifyAccessToken } = require("../utils/authToken");

const getAccessToken = (req) => {
  const authorization = req.get("authorization");
  if (authorization !== undefined) {
    const match = /^Bearer\s+([^\s]+)$/i.exec(authorization);
    if (!match) {
      throw new ApiError(401, "Invalid authentication credentials.");
    }
    return match[1];
  }

  return req.cookies?.accessToken;
};

const authenticateRequest = (required) =>
  asyncHandler(async (req, res, next) => {
    const token = getAccessToken(req);
    if (!token) {
      if (!required) return next();
      throw new ApiError(401, "Authentication is required.");
    }

    let claims;
    try {
      claims = verifyAccessToken(token);
    } catch (error) {
      if (
        error.name === "TokenExpiredError" ||
        error.name === "JsonWebTokenError" ||
        error.name === "NotBeforeError"
      ) {
        throw new ApiError(401, "Invalid or expired authentication token.");
      }
      throw error;
    }

    if (
      !claims ||
      typeof claims !== "object" ||
      typeof claims.sub !== "string" ||
      typeof claims.jti !== "string" ||
      typeof claims.exp !== "number" ||
      !mongoose.Types.ObjectId.isValid(claims.sub)
    ) {
      throw new ApiError(401, "Invalid authentication token.");
    }

    if (await RevokedAccessToken.exists({ jti: claims.jti })) {
      throw new ApiError(401, "Authentication token has been revoked.");
    }

    const user = await User.findById(claims.sub).select(
      "_id role status isEmailVerified +passwordChangedAt",
    );
    if (!user || user.status !== "ACTIVE" || !user.isEmailVerified) {
      throw new ApiError(401, "Account is not authorized.");
    }
    if (
      user.passwordChangedAt &&
      typeof claims.iat === "number" &&
      claims.iat * 1000 < user.passwordChangedAt.getTime()
    ) {
      throw new ApiError(401, "Authentication token has been revoked.");
    }

    req.user = {
      _id: user._id,
      id: user._id.toString(),
      role: user.role,
    };
    req.auth = { claims };

    return next();
  });

const authenticate = authenticateRequest(true);
const optionalAuthenticate = authenticateRequest(false);

const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, "Authentication is required."));
  }
  if (!roles.includes(req.user.role)) {
    return next(new ApiError(403, "You are not authorized to perform this action."));
  }

  return next();
};

module.exports = { authenticate, optionalAuthenticate, requireRole };
