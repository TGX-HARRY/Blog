const adminService = require("../services/admin.service");
const { asyncHandler } = require("../utils/AsyncHandler");

exports.getSettings = asyncHandler(async (_req, res) => {
  const data = await adminService.getSettings();
  return res.status(200).json({ success: true, data });
});

exports.updateSettings = asyncHandler(async (req, res) => {
  const data = await adminService.updateSettings(req.body);
  return res.status(200).json({ success: true, data });
});

exports.getStats = asyncHandler(async (_req, res) => {
  const data = await adminService.getDashboardStats();
  return res.status(200).json({ success: true, data });
});
