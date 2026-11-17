const authService = require("../services/auth.service");
const { asyncHandler } = require("../utils/AsyncHandler");

const register = asyncHandler(async (req, res) => {
  const { username, email, password, confirmPassword } = req.body;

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
  const identifier = req.body.identifier ?? req.body.email ?? req.body.username;
  const { password } = req.body;

  const user = await authService.login(identifier, password);

  return res.status(200).json({
    success: true,
    data: user,
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword, confirmPassword } = req.body;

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