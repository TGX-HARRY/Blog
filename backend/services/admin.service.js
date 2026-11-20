const Post = require("../models/post.model");
const Comment = require("../models/comment.model");
const User = require("../models/user.model");
const SiteSettings = require("../models/siteSettings.model");
const config = require("../config");
const ApiError = require("../utils/ApiError");

const SETTINGS_FIELDS = new Set(Object.keys(config.SITE_DEFAULTS));

const serializeSettings = (settings) => {
  const source = settings?.toObject ? settings.toObject() : settings || {};
  return Object.fromEntries(
    Object.keys(config.SITE_DEFAULTS).map((field) => [
      field,
      source[field] ?? config.SITE_DEFAULTS[field],
    ]),
  );
};

const getSettings = async () => {
  const settings = await SiteSettings.findOne({ key: "global" }).lean();
  return serializeSettings(settings);
};

const updateSettings = async (updates) => {
  if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
    throw new ApiError(400, "Settings must be an object.");
  }
  const fields = Object.keys(updates);
  const unsupported = fields.filter((field) => !SETTINGS_FIELDS.has(field));
  if (unsupported.length) {
    throw new ApiError(400, "Settings contain unsupported fields.", {
      code: "VALIDATION_ERROR",
      errors: unsupported.map((field) => ({
        field,
        message: "This setting cannot be changed.",
      })),
    });
  }

  const safeUpdates = {};
  for (const [field, value] of Object.entries(updates)) {
    if (field === "postsPerPage") {
      if (!Number.isSafeInteger(value) || value < 1 || value > 100) {
        throw new ApiError(400, "postsPerPage must be an integer from 1 to 100.");
      }
      safeUpdates[field] = value;
      continue;
    }
    if (["allowRegistrations", "enableAutoSave"].includes(field)) {
      if (typeof value !== "boolean") {
        throw new ApiError(400, `${field} must be a boolean.`);
      }
      safeUpdates[field] = value;
      continue;
    }
    if (
      typeof value !== "string" ||
      value.trim().length === 0 ||
      value.length > (field === "siteDescription" ? 1000 : 200)
    ) {
      throw new ApiError(400, `${field} must be a non-empty valid string.`);
    }
    safeUpdates[field] = value.trim();
  }

  if (!Object.keys(safeUpdates).length) return getSettings();
  const updated = await SiteSettings.findOneAndUpdate(
    { key: "global" },
    { $set: safeUpdates, $setOnInsert: { key: "global" } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );
  return serializeSettings(updated);
};

const getDashboardStats = async () => {
  const [
    totalPosts,
    publishedPosts,
    draftPosts,
    scheduledPosts,
    pendingPosts,
    totalComments,
    visibleComments,
    hiddenComments,
    totalUsers,
    activeUsers,
    engagement,
  ] = await Promise.all([
    Post.countDocuments(),
    Post.countDocuments({ status: "PUBLISHED" }),
    Post.countDocuments({ status: "DRAFT" }),
    Post.countDocuments({ status: "SCHEDULED" }),
    Post.countDocuments({ status: "PENDING APPROVAL" }),
    Comment.countDocuments(),
    Comment.countDocuments({ status: { $ne: "hidden" } }),
    Comment.countDocuments({ status: "hidden" }),
    User.countDocuments(),
    User.countDocuments({ status: "ACTIVE" }),
    Post.aggregate([
      { $match: { status: "PUBLISHED" } },
      {
        $group: {
          _id: null,
          totalViews: { $sum: { $ifNull: ["$views", 0] } },
          totalLikes: {
            $sum: { $size: { $ifNull: ["$likes", []] } },
          },
        },
      },
    ]),
  ]);
  const totals = engagement[0] || { totalViews: 0, totalLikes: 0 };

  return {
    posts: {
      total: totalPosts,
      published: publishedPosts,
      drafts: draftPosts,
      scheduled: scheduledPosts,
      pendingApproval: pendingPosts,
    },
    comments: {
      total: totalComments,
      visible: visibleComments,
      hidden: hiddenComments,
    },
    users: { total: totalUsers, active: activeUsers },
    engagement: {
      totalViews: totals.totalViews,
      totalLikes: totals.totalLikes,
    },
  };
};

module.exports = { getSettings, updateSettings, getDashboardStats };
