const authService = require("../services/auth.service");
const { asyncHandler } = require("../utils/AsyncHandler");

const register = asyncHandler(async (req, res) => {
  const { username, email, password, confirmPassword } = req.body ?? {};

  const user = await authService.register(
    username,
    email,
    password,
    confirmPassword
  );

  return res.status(201).json({
    success: true,
    message: "Account created successfully. Please verify your email.",
    data: user,
  });
});

const login = asyncHandler(async (req, res) => {
  const body = req.body ?? {};
  const identifier = body.identifier ?? body.email ?? body.username;
  const { password } = body;

  const { user, accessToken } = await authService.login(identifier, password);

  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 1000,
    path: "/api",
  });
  return res.status(200).json({
    success: true,
    data: user,
    accessToken,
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

module.exports = { login, register, changePassword };