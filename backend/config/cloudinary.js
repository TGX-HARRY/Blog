const cloudinary = require("cloudinary").v2;
const config = require("./index");
const ApiError = require("../utils/ApiError");

const uploadBuffer = (buffer) => {
  if (
    !config.CLOUDINARY_CLOUD_NAME ||
    !config.CLOUDINARY_API_KEY ||
    !config.CLOUDINARY_API_SECRET
  ) {
    throw new ApiError(503, "Image storage is not configured.", {
      code: "UPLOAD_STORAGE_NOT_CONFIGURED",
    });
  }

  cloudinary.config({
    cloud_name: config.CLOUDINARY_CLOUD_NAME,
    api_key: config.CLOUDINARY_API_KEY,
    api_secret: config.CLOUDINARY_API_SECRET,
  });

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: "image", folder: "inkspace" },
      (error, result) => {
        if (error) {
          reject(
            new ApiError(502, "Image storage rejected the upload.", {
              code: "IMAGE_UPLOAD_FAILED",
              cause: error,
            }),
          );
          return;
        }
        if (!result?.secure_url || !result.public_id) {
          reject(
            new ApiError(502, "Image storage returned an invalid response.", {
              code: "IMAGE_UPLOAD_FAILED",
            }),
          );
          return;
        }
        resolve(result);
      },
    );
    stream.end(buffer);
  });
};

module.exports = { uploadBuffer };
