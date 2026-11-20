const statsService = require("../services/stats.service");
const { asyncHandler } = require("../utils/AsyncHandler");

exports.getMyStats = asyncHandler(async (req, res) => {
  const data = await statsService.getUserDashboardStats(req.user._id);
  return res.status(200).json({ success: true, data });
});
