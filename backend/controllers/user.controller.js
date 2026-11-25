const userService = require("../services/user.service");
const { asyncHandler } = require("../utils/AsyncHandler");

exports.listAll = asyncHandler(async (req, res) => {
  const data = await userService.listUsers(req.query);
  return res.status(200).json({ success: true, data });
});

exports.getById = asyncHandler(async (req, res) => {
  const data = await userService.getPublicProfile(req.params.id);
  return res.status(200).json({ success: true, data });
});

exports.getMe = asyncHandler(async (req, res) => {
  const data = await userService.getProfile(req.user._id);
  return res.status(200).json({ success: true, data });
});

exports.update = asyncHandler(async (req, res) => {
  const data = await userService.updateProfile(
    req.params.id,
    req.body,
    req.user,
  );
  return res.status(200).json({ success: true, data });
});

exports.updateMe = asyncHandler(async (req, res) => {
  const data = await userService.updateProfile(
    req.user._id,
    req.body,
    req.user,
  );
  return res.status(200).json({ success: true, data });
});

exports.updateAvatar = asyncHandler(async (req, res) => {
  const data = await userService.updateProfile(
    req.params.id,
    { avatarUrl: req.body?.avatarUrl },
    req.user,
  );
  return res.status(200).json({ success: true, data });
});

exports.updateAvatarMe = asyncHandler(async (req, res) => {
  const data = await userService.updateProfile(
    req.user._id,
    { avatarUrl: req.body?.avatarUrl },
    req.user,
  );
  return res.status(200).json({ success: true, data });
});

exports.updateRole = asyncHandler(async (req, res) => {
  const data = await userService.updateRole(
    req.params.id,
    req.body?.role,
    req.user,
  );
  return res.status(200).json({ success: true, data });
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const data = await userService.updateStatus(
    req.params.id,
    req.body?.status,
    req.user,
  );
  return res.status(200).json({ success: true, data });
});
