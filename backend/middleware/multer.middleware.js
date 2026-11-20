const multer = require("multer");
const config = require("../config");
const ApiError = require("../utils/ApiError");

const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (_req, file, callback) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      callback(
        new ApiError(415, "Only JPEG, PNG, and WebP images are accepted.", {
          code: "UNSUPPORTED_MEDIA_TYPE",
        }),
      );
      return;
    }
    callback(null, true);
  },
  limits: {
    fileSize: config.MAX_UPLOAD_BYTES,
    files: 1,
  },
});

module.exports = { upload };
