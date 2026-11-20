const mongoose = require("mongoose");
const Post = require("../models/post.model");
const ApiError = require("../utils/ApiError");

const EMPTY_STATS = Object.freeze({
  totalPosts: 0,
  totalViews: 0,
  totalLikes: 0,
  totalComments: 0,
  avgViewsPerPost: 0,
  engagementRatePercent: 0,
  topPost: null,
});

const getUserDashboardStats = async (userId) => {
  if (!mongoose.Types.ObjectId.isValid(String(userId))) {
    throw new ApiError(400, "A valid user ID is required.", {
      code: "INVALID_ID",
    });
  }
  const authorId = new mongoose.Types.ObjectId(String(userId));
  const [stats] = await Post.aggregate([
    { $match: { authorId, status: "PUBLISHED" } },
    {
      $project: {
        title: 1,
        slug: 1,
        views: { $ifNull: ["$views", 0] },
        commentCount: { $ifNull: ["$commentCount", 0] },
        likesCount: { $size: { $ifNull: ["$likes", []] } },
      },
    },
    { $sort: { views: -1, likesCount: -1 } },
    {
      $group: {
        _id: null,
        totalPosts: { $sum: 1 },
        totalViews: { $sum: "$views" },
        totalLikes: { $sum: "$likesCount" },
        totalComments: { $sum: "$commentCount" },
        topPost: {
          $first: {
            title: "$title",
            slug: "$slug",
            views: "$views",
            likesCount: "$likesCount",
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        totalPosts: 1,
        totalViews: 1,
        totalLikes: 1,
        totalComments: 1,
        avgViewsPerPost: {
          $round: [{ $divide: ["$totalViews", "$totalPosts"] }, 1],
        },
        engagementRatePercent: {
          $cond: [
            { $gt: ["$totalViews", 0] },
            {
              $round: [
                {
                  $multiply: [
                    {
                      $divide: [
                        { $add: ["$totalLikes", "$totalComments"] },
                        "$totalViews",
                      ],
                    },
                    100,
                  ],
                },
                2,
              ],
            },
            0,
          ],
        },
        topPost: 1,
      },
    },
  ]);
  return stats || { ...EMPTY_STATS };
};

module.exports = { getUserDashboardStats };
