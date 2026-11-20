const mongoose = require("mongoose");

const GoogleNonceSchema = new mongoose.Schema(
  {
    nonceHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);

GoogleNonceSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("GoogleNonce", GoogleNonceSchema);
