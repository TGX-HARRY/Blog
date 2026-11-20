// controllers/user.controller.js
// Handles HTTP request/response for User routes.

const userService = require('../services/userService');
const userProfileService = require('../services/user.service');
const ApiError = require('../utils/ApiError');
const { asyncHandler } = require('../utils/AsyncHandler');

// GET /api/users
exports.listAll = (_req, res, next) => {
  try {
    const users = userService.getAll();
    res.json(users);
  } catch (err) {
    next(err);
  }
};

// GET /api/users/:id
exports.getById = (req, res, next) => {
  try {
    const user = userService.getById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    next(err);
  }
};

// POST /api/users
exports.create = (req, res, next) => {
  try {
    const user = userService.create(req.body);
    res.status(201).json(user);
  } catch (err) {
    err.statusCode = 400;
    next(err);
  }
};

// PUT /api/users/:id
exports.update = (req, res, next) => {
  try {
    const user = userService.update(req.params.id, req.body);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    err.statusCode = 400;
    next(err);
  }
};

// PATCH /api/users/:id/role
exports.updateRole = (req, res, next) => {
  try {
    const { role, adminId } = req.body;
    const user = userService.updateRole(req.params.id, role, adminId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    err.statusCode = 403;
    next(err);
  }
};

// PATCH /api/users/:id/status
exports.updateStatus = (req, res, next) => {
  try {
    const { status, adminId } = req.body;
    const user = userService.updateStatus(req.params.id, status, adminId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    err.statusCode = 403;
    next(err);
  }
};


// -------------------------------------------------------------
// Update only avatarUrl
// -------------------------------------------------------------
exports.updateAvatar = asyncHandler(async (req, res) => {
  const { avatarUrl } = req.body;
  if (!avatarUrl) {
    throw new ApiError(400, "avatarUrl is required");
  }

  const userId = req.params?.id || req.user?.id || req.user?._id;
  if (!userId) {
    throw new ApiError(401, "Authentication required");
  }

  let updatedUser;
  try {
    updatedUser = await userProfileService.updateAvatar(userId, avatarUrl);
  } catch (err) {
    // If not found in Mongo or in legacy mode, check in-memory service
    if (userService.updateAvatar) {
      updatedUser = userService.updateAvatar(userId, avatarUrl);
    } else {
      throw err;
    }
  }

  res.status(200).json({
    success: true,
    message: "Avatar updated successfully",
    user: updatedUser,
  });
});