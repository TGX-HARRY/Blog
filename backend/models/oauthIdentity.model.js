const mongoose = require("mongoose");

const OAuthIdentitySchema = new mongoose.Schema(
  {
    provider: {
      type: String,
      enum: ["google"],
      required: true,
    },
    providerUserId: {
      type: String,
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

OAuthIdentitySchema.index(
  { provider: 1, providerUserId: 1 },
  { unique: true },
);
OAuthIdentitySchema.index({ provider: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model("OAuthIdentity", OAuthIdentitySchema);
