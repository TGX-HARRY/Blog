const postService = require("../services/post.service");
const { asyncHandler } = require("../utils/AsyncHandler");

const list = asyncHandler(async (req, res) => {
  const data = await postService.getAllPosts(req.query, req.user);
  return res.status(200).json({ success: true, data });
});

const listPublished = asyncHandler(async (_req, res) => {
  const data = await postService.getPublishedPosts();
  return res.status(200).json({ success: true, data });
});

const listFeatured = asyncHandler(async (_req, res) => {
  const data = await postService.getFeaturedPosts();
  return res.status(200).json({ success: true, data });
});

const getCategories = asyncHandler(async (_req, res) => {
  const data = await postService.getCategoriesWithCount();
  return res.status(200).json({ success: true, data });
});

const getTags = asyncHandler(async (_req, res) => {
  const data = await postService.getTagsWithCount();
  return res.status(200).json({ success: true, data });
});

const getBySlug = asyncHandler(async (req, res) => {
  const data = await postService.getPostBySlug(req.params.slug, req.user);
  return res.status(200).json({ success: true, data });
});

const getById = asyncHandler(async (req, res) => {
  const data = await postService.getPostById(req.params.id, req.user);
  return res.status(200).json({ success: true, data });
});

const getRelated = asyncHandler(async (req, res) => {
  const data = await postService.getRelatedPosts(req.params.id, req.query.limit);
  return res.status(200).json({ success: true, data });
});

const create = asyncHandler(async (req, res) => {
  const data = await postService.createPost(req.body, req.user);
  return res.status(201).json({ success: true, data });
});

const update = asyncHandler(async (req, res) => {
  const data = await postService.updatePost(req.params.id, req.body, req.user);
  return res.status(200).json({ success: true, data });
});

const remove = asyncHandler(async (req, res) => {
  await postService.deletePost(req.params.id, req.user);
  return res.status(200).json({
    success: true,
    message: "Post deleted successfully.",
  });
});

const toggleLike = asyncHandler(async (req, res) => {
  const data = await postService.toggleLike(req.params.id, req.user);
  return res.status(200).json({ success: true, data });
});

const toggleBookmark = asyncHandler(async (req, res) => {
  const data = await postService.toggleBookmark(req.params.id, req.user);
  return res.status(200).json({ success: true, data });
});

const incrementViews = asyncHandler(async (req, res) => {
  const data = await postService.incrementViews(req.params.id);
  return res.status(200).json({ success: true, data });
});

const setFeatured = asyncHandler(async (req, res) => {
  const data = await postService.setFeatured(
    req.params.id,
    req.body?.featured,
    req.user,
  );
  return res.status(200).json({ success: true, data });
});

const setStatus = asyncHandler(async (req, res) => {
  const data = await postService.setStatus(
    req.params.id,
    req.body?.status,
    req.body?.scheduledAt,
    req.user,
  );
  return res.status(200).json({ success: true, data });
});

module.exports = {
  list,
  listPublished,
  listFeatured,
  getCategories,
  getTags,
  getBySlug,
  getById,
  getRelated,
  create,
  update,
  remove,
  toggleLike,
  toggleBookmark,
  incrementViews,
  setFeatured,
  setStatus,
};
