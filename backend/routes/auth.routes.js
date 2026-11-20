const express = require("express");
const { rateLimit } = require("express-rate-limit");
const authController = require("../controllers/auth.controller");
const { authenticate } = require("../middleware/auth.middleware");

const router = express.Router();

const createAuthRateLimiter = (limit, message) =>
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) =>
      res.status(429).json({
        success: false,
        statusCode: 429,
        code: "AUTH_RATE_LIMITED",
        message,
      }),
  });

// Strict limiter for credential-verification & password-recovery endpoints
const credentialRateLimit = createAuthRateLimiter(
  10,
  "Too many authentication attempts. Try again in 15 minutes.",
);

// Separate limiter for onboarding & OAuth handshake flows
const onboardingRateLimit = createAuthRateLimiter(
  15,
  "Too many registration or OAuth requests. Try again in 15 minutes.",
);

// Public onboarding & OAuth routes
router.post("/register", onboardingRateLimit, authController.register);
router.post(
  "/resend-verification",
  onboardingRateLimit,
  authController.resendVerification,
);
router.get("/google/nonce", onboardingRateLimit, authController.googleNonce);
router.post("/google", onboardingRateLimit, authController.googleSignIn);

// Public credential & recovery routes
router.post("/login", credentialRateLimit, authController.login);
router.post("/verify-email", credentialRateLimit, authController.verifyEmail);
router.post(
  "/forgot-password",
  credentialRateLimit,
  authController.forgotPassword,
);
router.post(
  "/reset-password",
  credentialRateLimit,
  authController.resetPassword,
);

// Protected session & account routes
router.get("/me", authenticate, authController.me);
router.post("/logout", authenticate, authController.logout);
router.patch("/change-password", authenticate, authController.changePassword);

// Optional alias if your Vite client currently calls camelCase
router.patch("/changePassword", authenticate, authController.changePassword);

module.exports = router;
