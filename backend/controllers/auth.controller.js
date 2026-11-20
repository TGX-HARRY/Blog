const authService = require("../services/auth.service");
const { asyncHandler } = require("../utils/AsyncHandler");
const config = require("../config");

const authCookieOptions = () => ({
  httpOnly: true,
  secure: config.AUTH_COOKIE_SECURE,
  sameSite: config.AUTH_COOKIE_SAME_SITE,
  domain: config.AUTH_COOKIE_DOMAIN,
  maxAge: 60 * 60 * 1000,
  path: "/api",
});

const setAccessTokenCookie = (res, accessToken) => {
  res.cookie("accessToken", accessToken, authCookieOptions());
};

const clearAccessTokenCookie = (res) => {
  const { maxAge: _maxAge, ...options } = authCookieOptions();
  res.clearCookie("accessToken", options);
};

const register = asyncHandler(async (req, res) => {
  const { username, name, email, password, confirmPassword, role } =
    req.body ?? {};

  const user = await authService.register(
    username,
    email,
    password,
    confirmPassword,
    role,
    name,
  );

  return res.status(201).json({
    success: true,
    message: "Account created successfully. Please verify your email.",
    data: user,
  });
});

const verifyEmail = asyncHandler(async (req, res) => {
  const user = await authService.verifyEmail(req.body?.token);
  return res.status(200).json({
    success: true,
    message: "Email verified successfully.",
    data: user,
  });
});

const resendVerification = asyncHandler(async (req, res) => {
  await authService.resendVerificationEmail(req.body?.email);
  return res.status(200).json({
    success: true,
    message: "If the account needs verification, an email will be sent.",
  });
});

const forgotPassword = asyncHandler(async (req, res) => {
  await authService.requestPasswordReset(req.body?.email);
  return res.status(200).json({
    success: true,
    message: "If the account exists, password reset instructions will be sent.",
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  const { token, newPassword, confirmPassword } = req.body ?? {};
  await authService.resetPassword(token, newPassword, confirmPassword);
  return res.status(200).json({
    success: true,
    message: "Password reset successfully. Please sign in again.",
  });
});

const me = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user._id);
  return res.status(200).json({ success: true, data: user });
});

const login = asyncHandler(async (req, res) => {
  const body = req.body ?? {};
  const identifier = body.identifier ?? body.email ?? body.username;
  const { password } = body;

  const { user, accessToken } = await authService.login(identifier, password);

  setAccessTokenCookie(res, accessToken);
  return res.status(200).json({
    success: true,
    data: user,
    accessToken,
  });
});

const googleNonce = asyncHandler(async (_req, res) => {
  const nonce = await authService.createGoogleNonce();
  res.set("Cache-Control", "no-store");
  return res.status(200).json({
    success: true,
    data: { nonce, expiresIn: 300 },
  });
});

const googleSignIn = asyncHandler(async (req, res) => {
  const { credential, role, nonce } = req.body ?? {};
  const { user, accessToken } = await authService.loginWithGoogle(
    credential,
    role,
    nonce,
  );
  setAccessTokenCookie(res, accessToken);

  return res.status(200).json({
    success: true,
    data: user,
    accessToken,
  });
});

const logout = asyncHandler(async (req, res) => {
  await authService.revokeAccessToken(req.auth.claims);
  clearAccessTokenCookie(res);
  return res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword, confirmPassword } = req.body ?? {};

  await authService.changePassword(
    req.user._id,
    oldPassword,
    newPassword,
    confirmPassword,
  );

  return res.status(200).json({
    success: true,
    message: "Password changed successfully.",
  });
});

module.exports = {
  login,
  logout,
  register,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
  me,
  googleNonce,
  googleSignIn,
  changePassword,
};