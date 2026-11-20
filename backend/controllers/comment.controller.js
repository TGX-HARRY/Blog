const commentService = require("../services/comment.service");
const { asyncHandler } = require("../utils/AsyncHandler");

const listAll = asyncHandler(async (req, res) => {
  const data = await commentService.listAllComments(req.query);
  return res.status(200).json({ success: true, data });
});

const listByPost = asyncHandler(async (req, res) => {
  const data = await commentService.listCommentsByPost(
    req.params.postId,
    req.query,
    req.user,
  );
  return res.status(200).json({ success: true, data });
});

const getById = asyncHandler(async (req, res) => {
  const data = await commentService.getCommentById(req.params.id, req.user);
  return res.status(200).json({ success: true, data });
});

const create = asyncHandler(async (req, res) => {
  const data = await commentService.createComment(req.body, req.user);
  return res.status(201).json({ success: true, data });
});

const update = asyncHandler(async (req, res) => {
  const data = await commentService.updateComment(
    req.params.id,
    req.body,
    req.user,
  );
  return res.status(200).json({ success: true, data });
});

const remove = asyncHandler(async (req, res) => {
  const data = await commentService.deleteComment(req.params.id, req.user);
  return res.status(200).json({
    success: true,
    message: "Comment deleted successfully.",
    data,
  });
});

const setVisibility = asyncHandler(async (req, res) => {
  const data = await commentService.setCommentVisibility(
    req.params.id,
    req.body?.status,
    req.user,
  );
  return res.status(200).json({ success: true, data });
});

module.exports = {
  listAll,
  listByPost,
  getById,
  create,
  update,
  remove,
  setVisibility,
};
