const { uploadBuffer } = require("../config/cloudinary");
const config = require("../config");
const ApiError = require("../utils/ApiError");

const matchesImageSignature = (buffer, mimeType) => {
  if (!Buffer.isBuffer(buffer)) return false;
  if (mimeType === "image/jpeg") {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return buffer.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    );
  }
  if (mimeType === "image/webp") {
    return (
      buffer.length >= 12 &&
      buffer.toString("ascii", 0, 4) === "RIFF" &&
      buffer.toString("ascii", 8, 12) === "WEBP"
    );
  }
  return false;
};

const uploadImage = async (file) => {
  if (!file?.buffer || !file.size) {
    throw new ApiError(400, "An image file is required.", {
      code: "IMAGE_REQUIRED",
    });
  }
  if (
    file.size > config.MAX_UPLOAD_BYTES ||
    !matchesImageSignature(file.buffer, file.mimetype)
  ) {
    throw new ApiError(415, "Image content does not match an allowed image type.", {
      code: "INVALID_IMAGE_CONTENT",
    });
  }

  const uploaded = await uploadBuffer(file.buffer);
  return {
    url: uploaded.secure_url,
    publicId: uploaded.public_id,
    format: uploaded.format,
    bytes: uploaded.bytes,
    width: uploaded.width,
    height: uploaded.height,
  };
};

module.exports = { uploadImage };
