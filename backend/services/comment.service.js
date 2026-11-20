const mongoose = require("mongoose");
const Comment = require("../models/comment.model");
const Post = require("../models/post.model");
const ApiError = require("../utils/ApiError");
const config = require("../config");

const COMMENT_STATUSES = ["visible", "hidden"];
const MAX_PAGE_NUMBER = 100000;

const validateId = (id, field) => {
  if (typeof id !== "string" || !/^[a-f\d]{24}$/i.test(id)) {
    throw new ApiError(400, `A valid ${field} is required.`, {
      code: "INVALID_ID",
      errors: [{ field, message: `${field} must be a MongoDB ObjectId.` }],
    });
  }
  return new mongoose.Types.ObjectId(id);
};

const getActor = (actor) => {
  const id = actor?._id ?? actor?.id;
  if (!id || !mongoose.Types.ObjectId.isValid(String(id))) {
    throw new ApiError(401, "Authentication is required.");
  }
  return { id: new mongoose.Types.ObjectId(String(id)), role: actor.role };
};

const serializeComment = (comment) => {
  const value =
    typeof comment.toObject === "function" ? comment.toObject() : comment;
  return {
    id: String(value._id ?? value.id),
    postId: String(value.postId),
    userId: String(value.userId),
    parentId: value.parentId ? String(value.parentId) : null,
    body: value.body,
    status: value.status === "hidden" ? "hidden" : "visible",
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
  };
};

const parsePagination = ({ page, limit }) => {
  const pageNumber = page === undefined ? 1 : Number(page);
  const pageSize = limit === undefined ? config.COMMENTS_PER_PAGE : Number(limit);

  if (
    !Number.isSafeInteger(pageNumber) ||
    pageNumber < 1 ||
    pageNumber > MAX_PAGE_NUMBER
  ) {
    throw new ApiError(400, "Page must be a positive integer.", {
      code: "VALIDATION_ERROR",
      errors: [{ field: "page", message: `Page must be between 1 and ${MAX_PAGE_NUMBER}.` }],
    });
  }
  if (
    !Number.isSafeInteger(pageSize) ||
    pageSize < 1 ||
    pageSize > config.MAX_COMMENTS_PER_PAGE
  ) {
    throw new ApiError(400, "Limit is invalid.", {
      code: "VALIDATION_ERROR",
      errors: [{
        field: "limit",
        message: `Limit must be between 1 and ${config.MAX_COMMENTS_PER_PAGE}.`,
      }],
    });
  }

  return { page: pageNumber, pageSize };
};

const listPage = async (filter, pagination) => {
  const { page, pageSize } = pagination;
  const [comments, total] = await Promise.all([
    Comment.find(filter)
      .sort({ createdAt: 1, _id: 1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize),
    Comment.countDocuments(filter),
  ]);

  return {
    comments: comments.map(serializeComment),
    page,
    pageSize,
    total,
    totalPages: Math.ceil(total / pageSize),
  };
};

const validateBody = (body) => {
  if (typeof body !== "string" || !body.trim()) {
    throw new ApiError(400, "Comment body is required.", {
      code: "VALIDATION_ERROR",
      errors: [{ field: "body", message: "Comment body cannot be empty." }],
    });
  }
  if (body.trim().length > 1000) {
    throw new ApiError(400, "Comment body is too long.", {
      code: "VALIDATION_ERROR",
      errors: [{ field: "body", message: "Comment body must be at most 1000 characters." }],
    });
  }
  return body.trim();
};

const validatePayload = (payload, allowedFields) => {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new ApiError(400, "Comment data must be an object.", {
      code: "VALIDATION_ERROR",
    });
  }
  const unsupportedFields = Object.keys(payload).filter(
    (field) => !allowedFields.includes(field),
  );
  if (unsupportedFields.length > 0) {
    throw new ApiError(400, "Comment data contains unsupported fields.", {
      code: "VALIDATION_ERROR",
      errors: unsupportedFields.map((field) => ({
        field,
        message: "This field cannot be set by the client.",
      })),
    });
  }
};

const updatePostCommentCount = async (postId, amount) => {
  return Post.updateOne({ _id: postId }, [
    {
      $set: {
        commentCount: {
          $max: [0, { $add: [{ $ifNull: ["$commentCount", 0] }, amount] }],
        },
      },
    },
  ]);
};

const canManagePost = (post, actor) => {
  if (actor?.role === "ADMIN") return true;
  const actorId = actor?._id ?? actor?.id;
  return Boolean(
    actor?.role === "AUTHOR" &&
      actorId &&
      post.authorId?.toString() === String(actorId),
  );
};

const getPostForComments = async (postId, actor) => {
  const postObjectId = validateId(postId, "postId");
  const post = await Post.findById(postObjectId);
  if (!post) throw new ApiError(404, "Post not found.");

  if (post.status !== "PUBLISHED" && !canManagePost(post, actor)) {
    throw new ApiError(404, "Post not found.");
  }
  return post;
};

const listAllComments = async (query = {}) => {
  const pagination = parsePagination(query);
  const filter = {};

  if (query.status !== undefined) {
    if (typeof query.status !== "string" || !COMMENT_STATUSES.includes(query.status)) {
      throw new ApiError(400, "Comment status is invalid.", {
        code: "VALIDATION_ERROR",
        errors: [{ field: "status", message: "Status must be visible or hidden." }],
      });
    }
    filter.status =
      query.status === "hidden" ? "hidden" : { $ne: "hidden" };
  }
  if (query.postId !== undefined) {
    filter.postId = validateId(query.postId, "postId");
  }

  return listPage(filter, pagination);
};

const listCommentsByPost = async (
  postId,
  query = {},
  actor,
) => {
  const includeHidden = query.includeHidden === "true";
  if (
    query.includeHidden !== undefined &&
    query.includeHidden !== "true" &&
    query.includeHidden !== "false"
  ) {
    throw new ApiError(400, "includeHidden must be true or false.", {
      code: "VALIDATION_ERROR",
      errors: [{
        field: "includeHidden",
        message: "includeHidden must be true or false.",
      }],
    });
  }
  const post = await getPostForComments(postId, actor);
  if (includeHidden && !canManagePost(post, actor)) {
    throw new ApiError(403, "Only the post author or an administrator can view hidden comments.");
  }
  const filter = { postId: post._id };
  if (!includeHidden) filter.status = { $ne: "hidden" };
  return listPage(filter, parsePagination(query));
};

const getCommentById = async (commentId, actor) => {
  const id = validateId(commentId, "commentId");
  const comment = await Comment.findById(id);
  if (!comment) throw new ApiError(404, "Comment not found.");

  const post = await getPostForComments(String(comment.postId), actor);
  if (comment.status === "hidden" && !canManagePost(post, actor)) {
    throw new ApiError(404, "Comment not found.");
  }
  return serializeComment(comment);
};

const createComment = async (payload, actor) => {
  validatePayload(payload, ["postId", "parentId", "body"]);
  const { id: userId } = getActor(actor);
  const body = validateBody(payload.body);
  const post = await getPostForComments(payload.postId, actor);

  let parentId = null;
  if (payload.parentId !== undefined && payload.parentId !== null && payload.parentId !== "") {
    parentId = validateId(payload.parentId, "parentId");
    const parent = await Comment.findOne({
      _id: parentId,
      postId: post._id,
      status: { $ne: "hidden" },
    });
    if (!parent) {
      throw new ApiError(404, "Reply target not found.");
    }
  }

  const comment = await Comment.create({
    postId: post._id,
    userId,
    parentId,
    body,
  });
  const postUpdate = await updatePostCommentCount(post._id, 1);
  if (!postUpdate.matchedCount) {
    await Comment.deleteOne({ _id: comment._id });
    throw new ApiError(404, "Post not found.");
  }
  return serializeComment(comment);
};

const updateComment = async (commentId, payload, actor) => {
  validatePayload(payload, ["body"]);
  const { id: userId } = getActor(actor);
  const id = validateId(commentId, "commentId");
  const body = validateBody(payload.body);
  const comment = await Comment.findById(id);

  if (!comment) throw new ApiError(404, "Comment not found.");
  if (!comment.userId.equals(userId)) {
    throw new ApiError(403, "You can only edit your own comments.");
  }

  const updated = await Comment.findByIdAndUpdate(
    id,
    { $set: { body } },
    { new: true, runValidators: true },
  );
  if (!updated) throw new ApiError(404, "Comment not found.");
  return serializeComment(updated);
};

const canManageComment = async (comment, actor) => {
  const { id, role } = getActor(actor);
  if (role === "ADMIN" || comment.userId.equals(id)) return true;
  if (role !== "AUTHOR") return false;

  const post = await Post.findById(comment.postId).select("authorId");
  return Boolean(post && post.authorId.equals(id));
};

const deleteComment = async (commentId, actor) => {
  const id = validateId(commentId, "commentId");
  const comment = await Comment.findById(id);
  if (!comment) throw new ApiError(404, "Comment not found.");
  if (!(await canManageComment(comment, actor))) {
    throw new ApiError(403, "You are not authorized to delete this comment.");
  }

  const deletedIds = [comment._id];
  const knownIds = new Set([comment._id.toString()]);
  let frontier = [comment._id];

  while (frontier.length > 0) {
    const children = await Comment.find({
      postId: comment.postId,
      parentId: { $in: frontier },
    })
      .select("_id status")
      .lean();
    const newChildren = children.filter(
      ({ _id }) => !knownIds.has(_id.toString()),
    );
    frontier = newChildren.map(({ _id }) => _id);
    for (const childId of frontier) {
      knownIds.add(childId.toString());
      deletedIds.push(childId);
    }
  }

  const result = await Comment.deleteMany({ _id: { $in: deletedIds } });
  if (result.deletedCount > 0) {
    await updatePostCommentCount(comment.postId, -result.deletedCount);
  }
  return { deletedCount: result.deletedCount };
};

const setCommentVisibility = async (commentId, status, actor) => {
  const { id: actorId, role } = getActor(actor);
  if (!["ADMIN", "AUTHOR"].includes(role)) {
    throw new ApiError(403, "You are not authorized to manage comment visibility.");
  }
  if (typeof status !== "string" || !COMMENT_STATUSES.includes(status)) {
    throw new ApiError(400, "Comment status must be visible or hidden.", {
      code: "VALIDATION_ERROR",
      errors: [{ field: "status", message: "Status must be visible or hidden." }],
    });
  }

  const id = validateId(commentId, "commentId");
  const comment = await Comment.findById(id);
  if (!comment) throw new ApiError(404, "Comment not found.");

  if (role === "AUTHOR") {
    const post = await Post.findById(comment.postId).select("authorId");
    if (!post || !post.authorId.equals(actorId)) {
      throw new ApiError(403, "You can only manage comments on your own posts.");
    }
  }

  const previousStatus = comment.status === "hidden" ? "hidden" : "visible";
  if (previousStatus === status) return serializeComment(comment);

  const result = await Comment.updateOne(
    { _id: id, status: comment.status },
    { $set: { status } },
    { runValidators: true },
  );
  if (!result.modifiedCount) {
    const latest = await Comment.findById(id);
    if (!latest) throw new ApiError(404, "Comment not found.");
    return serializeComment(latest);
  }

  const updated = await Comment.findById(id);
  if (!updated) throw new ApiError(404, "Comment not found.");
  return serializeComment(updated);
};

module.exports = {
  listAllComments,
  listCommentsByPost,
  getCommentById,
  createComment,
  updateComment,
  deleteComment,
  setCommentVisibility,
};
