const uploadService = require("../services/upload.service");
const { asyncHandler } = require("../utils/AsyncHandler");

exports.uploadImage = asyncHandler(async (req, res) => {
  const data = await uploadService.uploadImage(req.file);
  return res.status(201).json({ success: true, data });
});
