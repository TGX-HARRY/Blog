const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const ApiError = require("./ApiError");

const TOKEN_ISSUER = "inkspace-api";
const TOKEN_AUDIENCE = "inkspace-api";
const TOKEN_EXPIRY = "1h";

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (typeof secret !== "string" || Buffer.byteLength(secret) < 32) {
    throw new ApiError(500, "Authentication is not configured.", {
      code: "AUTH_CONFIGURATION_ERROR",
    });
  }

  return secret;
};

const signAccessToken = (userId) =>
  jwt.sign({}, getJwtSecret(), {
    algorithm: "HS256",
    audience: TOKEN_AUDIENCE,
    expiresIn: TOKEN_EXPIRY,
    issuer: TOKEN_ISSUER,
    jwtid: crypto.randomUUID(),
    subject: String(userId),
  });

const verifyAccessToken = (token) =>
  jwt.verify(token, getJwtSecret(), {
    algorithms: ["HS256"],
    audience: TOKEN_AUDIENCE,
    issuer: TOKEN_ISSUER,
  });

module.exports = { signAccessToken, verifyAccessToken };
