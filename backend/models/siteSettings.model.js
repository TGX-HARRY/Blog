const mongoose = require("mongoose");

const SiteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      enum: ["global"],
      unique: true,
      default: "global",
      required: true,
    },
    siteName: { type: String, trim: true, maxlength: 100 },
    siteTagline: { type: String, trim: true, maxlength: 200 },
    siteDescription: { type: String, trim: true, maxlength: 1000 },
    allowRegistrations: { type: Boolean, default: true },
    postsPerPage: { type: Number, min: 1, max: 100, default: 6 },
    enableAutoSave: { type: Boolean, default: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model("SiteSettings", SiteSettingsSchema);
