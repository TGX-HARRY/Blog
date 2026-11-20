const mongoose = require("mongoose");
const Post = require("../models/post.model");
const Comment = require("../models/comment.model");
const config = require("../config");
const ApiError = require("../utils/ApiError");
const { createBaseSlug, createUniqueSlug } = require("../utils/slugify");
const { urlValidator } = require("../utils/validator");

const POST_STATUSES = [
  "DRAFT",
  "PENDING APPROVAL",
  "SCHEDULED",
  "PUBLISHED",
  "REJECTED",
];
const USER_ROLES = ["ADMIN", "AUTHOR", "READER"];
const POST_FIELDS = new Set([
  "title",
  "content",
  "excerpt",
  "slug",
  "seoTitle",
  "seoDescription",
  "coverUrl",
  "tags",
  "categories",
  "scheduledAt",
  "status",
  "featured",
  "publishedAt",
]);

const validateId = (id, field = "postId") => {
  if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Valid ${field} is required.`, {
      code: "INVALID_ID",
    });
  }
  return new mongoose.Types.ObjectId(id);
};

const getActor = (actor, roles = USER_ROLES) => {
  const actorId = actor?._id ?? actor?.id;
  if (!actor || !mongoose.Types.ObjectId.isValid(String(actorId))) {
    throw new ApiError(401, "Authentication is required.");
  }
  if (!roles.includes(actor.role)) {
    throw new ApiError(403, "You are not authorized to perform this action.");
  }

  return {
    id: new mongoose.Types.ObjectId(String(actorId)),
    role: actor.role,
  };
};

const getVisibilityFilter = (actor) => {
  if (!actor) return { status: "PUBLISHED" };

  const { id, role } = getActor(actor);
  if (role === "ADMIN") return {};
  if (role === "AUTHOR") {
    return {
      $or: [{ status: "PUBLISHED" }, { authorId: id }],
    };
  }
  return { status: "PUBLISHED" };
};

const getEditablePost = async (postId, actor) => {
  const id = validateId(postId);
  const authenticatedActor = getActor(actor, ["ADMIN", "AUTHOR"]);
  const post = await Post.findById(id);

  if (!post) {
    throw new ApiError(404, "Post not found.");
  }

  const isOwner = String(post.authorId) === authenticatedActor.id.toString();
  if (authenticatedActor.role !== "ADMIN" && !isOwner) {
    throw new ApiError(404, "Post not found.");
  }

  return { post, actor: authenticatedActor };
};

const addStringArray = (input, field, errors, { lowercase = false } = {}) => {
  if (input === undefined) return undefined;
  if (!Array.isArray(input) || input.length > 20) {
    errors.push({
      field,
      message: `${field} must be an array of up to 20 strings.`,
    });
    return undefined;
  }
  if (input.some((value) => typeof value !== "string")) {
    errors.push({ field, message: `${field} must contain only strings.` });
    return undefined;
  }

  return [...new Set(input.map((value) => {
    const cleanValue = value.trim();
    return lowercase ? cleanValue.toLowerCase() : cleanValue;
  }).filter(Boolean))];
};

const validatePostInput = (input, { partial = false, isAdmin = false } = {}) => {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new ApiError(400, "Post data must be an object.", {
      code: "VALIDATION_ERROR",
    });
  }

  const errors = [];
  const forbiddenFields = [];
  for (const field of Object.keys(input)) {
    if (!POST_FIELDS.has(field)) {
      errors.push({ field, message: "This field cannot be set by the client." });
    }
  }

  if (!isAdmin) {
    if (input.status !== undefined) {
      if (typeof input.status !== "string") {
        errors.push({ field: "status", message: "Status must be a string." });
      } else {
        const status = input.status.trim().toUpperCase();
        if (
          !["DRAFT", "PENDING APPROVAL", "SCHEDULED", "PUBLISHED"].includes(
            status,
          )
        ) {
          forbiddenFields.push("status");
        }
      }
    }
    if (input.featured !== undefined) forbiddenFields.push("featured");
    if (input.publishedAt !== undefined) forbiddenFields.push("publishedAt");
  }

  if (forbiddenFields.length > 0) {
    throw new ApiError(403, "You are not authorized to change these fields.", {
      code: "FORBIDDEN_FIELDS",
      errors: forbiddenFields.map((field) => ({
        field,
        message: "This field cannot be changed for this account.",
      })),
    });
  }

  const output = {};
  if (!partial || input.title !== undefined) {
    const title = typeof input.title === "string" ? input.title.trim() : "";
    if (!title || title.length > 200) {
      errors.push({
        field: "title",
        message: "Title is required and must be at most 200 characters.",
      });
    } else {
      output.title = title;
    }
  }

  if (!partial || input.content !== undefined) {
    const content = typeof input.content === "string" ? input.content.trim() : "";
    if (content.length < 200 || content.length > 30000) {
      errors.push({
        field: "content",
        message: "Content must be between 200 and 30000 characters.",
      });
    } else {
      output.content = content;
    }
  }

  if (!partial || input.coverUrl !== undefined) {
    const coverUrl =
      typeof input.coverUrl === "string" ? input.coverUrl.trim() : "";
    if (
      (!partial && !coverUrl) ||
      (coverUrl && !urlValidator.validator(coverUrl))
    ) {
      errors.push({
        field: "coverUrl",
        message: "A valid HTTP or HTTPS cover image URL is required.",
      });
    } else if (coverUrl) {
      output.coverUrl = coverUrl;
    }
  }

  if (input.excerpt !== undefined) {
    if (typeof input.excerpt !== "string" || input.excerpt.length > 2000) {
      errors.push({
        field: "excerpt",
        message: "Excerpt must be a string of at most 2000 characters.",
      });
    } else {
      output.excerpt = input.excerpt.trim();
    }
  }

  if (input.slug !== undefined) {
    if (typeof input.slug !== "string" || input.slug.trim().length > 200) {
      errors.push({ field: "slug", message: "Slug must be a string of at most 200 characters." });
    } else {
      const slug = createBaseSlug(input.slug);
      if (input.slug.trim() && !slug) {
        errors.push({ field: "slug", message: "Slug must contain letters or numbers." });
      } else if (slug) {
        output.slug = slug;
      }
    }
  }

  for (const [field, maxLength] of [
    ["seoTitle", 200],
    ["seoDescription", 320],
  ]) {
    if (input[field] === undefined) continue;
    if (typeof input[field] !== "string" || input[field].length > maxLength) {
      errors.push({
        field,
        message: `${field} must be a string of at most ${maxLength} characters.`,
      });
    } else {
      output[field] = input[field].trim();
    }
  }

  const tags = addStringArray(input.tags, "tags", errors, {
    lowercase: true,
  });
  if (tags !== undefined) output.tags = tags;
  const categories = addStringArray(input.categories, "categories", errors, {
    lowercase: true,
  });
  if (categories !== undefined) output.categories = categories;

  if (input.status !== undefined) {
    if (typeof input.status !== "string") {
      errors.push({ field: "status", message: "Status must be a string." });
    } else {
      const status = input.status.trim().toUpperCase();
      if (!POST_STATUSES.includes(status)) {
        errors.push({ field: "status", message: "Status is not supported." });
      } else {
        output.status =
          !isAdmin && ["PUBLISHED", "SCHEDULED"].includes(status)
            ? "PENDING APPROVAL"
            : status;
      }
    }
  }

  if (input.featured !== undefined) {
    if (typeof input.featured !== "boolean") {
      errors.push({ field: "featured", message: "Featured must be a boolean." });
    } else {
      output.featured = input.featured;
    }
  }

  if (input.scheduledAt !== undefined) {
    const scheduledAt = new Date(input.scheduledAt);
    if (
      !(typeof input.scheduledAt === "string" ||
        input.scheduledAt instanceof Date) ||
      Number.isNaN(scheduledAt.getTime())
    ) {
      errors.push({
        field: "scheduledAt",
        message: "scheduledAt must be a valid date.",
      });
    } else {
      output.scheduledAt = scheduledAt;
    }
  }

  if (isAdmin && input.publishedAt !== undefined) {
    const publishedAt = new Date(input.publishedAt);
    if (
      (typeof input.publishedAt !== "string" &&
        !(input.publishedAt instanceof Date)) ||
      Number.isNaN(publishedAt.getTime())
    ) {
      errors.push({
        field: "publishedAt",
        message: "publishedAt must be a valid date.",
      });
    } else {
      output.publishedAt = publishedAt;
    }
  }

  if (errors.length > 0) {
    throw new ApiError(400, "Validation failed.", {
      code: "VALIDATION_ERROR",
      errors,
    });
  }

  return output;
};

const validateSchedule = (status, scheduledAt) => {
  if (
    status === "SCHEDULED" ||
    (status === "PENDING APPROVAL" && scheduledAt !== undefined)
  ) {
    if (!(scheduledAt instanceof Date) || Number.isNaN(scheduledAt.getTime())) {
      throw new ApiError(400, "A valid scheduledAt is required for scheduled posts.", {
        code: "VALIDATION_ERROR",
        errors: [{ field: "scheduledAt", message: "A valid date is required." }],
      });
    }
    if (scheduledAt.getTime() <= Date.now()) {
      throw new ApiError(400, "scheduledAt must be in the future.", {
        code: "VALIDATION_ERROR",
        errors: [{ field: "scheduledAt", message: "Date must be in the future." }],
      });
    }
    return;
  }
  if (scheduledAt !== undefined) {
    throw new ApiError(400, "scheduledAt is only valid for scheduled posts.", {
      code: "VALIDATION_ERROR",
      errors: [{ field: "scheduledAt", message: "Set status to SCHEDULED." }],
    });
  }
};

const handlePersistenceError = (error) => {
  if (error instanceof mongoose.Error.ValidationError) {
    throw new ApiError(400, "Post validation failed.", {
      code: "VALIDATION_ERROR",
      errors: Object.values(error.errors).map(({ path, message }) => ({
        field: path,
        message,
      })),
    });
  }
  if (error instanceof mongoose.Error.CastError) {
    throw new ApiError(400, "Invalid post data.", {
      code: "VALIDATION_ERROR",
      errors: [{ field: error.path, message: "Invalid value." }],
    });
  }
  if (error.code === 11000) {
    throw new ApiError(409, "A post with this title or slug already exists.", {
      code: "POST_CONFLICT",
    });
  }
};

const parseStringFilter = (value, field, maxLength) => {
  if (value === undefined) return undefined;
  if (typeof value !== "string" || value.trim().length > maxLength) {
    throw new ApiError(400, `${field} is invalid.`, {
      code: "VALIDATION_ERROR",
      errors: [{ field, message: `${field} must be a string of at most ${maxLength} characters.` }],
    });
  }
  return value.trim();
};

const createPost = async (postContent, actor) => {
  const authenticatedActor = getActor(actor, ["ADMIN", "AUTHOR"]);
  const isAdmin = authenticatedActor.role === "ADMIN";
  const postData = validatePostInput(postContent, { isAdmin });
  postData.authorId = authenticatedActor.id;
  postData.slug = postData.slug || createUniqueSlug(postData.title);
  postData.status = postData.status || "PENDING APPROVAL";
  postData.featured = isAdmin ? postData.featured ?? false : false;
  postData.tags = postData.tags || [];
  postData.categories = postData.categories || [];
  validateSchedule(postData.status, postData.scheduledAt);
  if (postData.status === "PUBLISHED" && !postData.publishedAt) {
    postData.publishedAt = new Date();
  }
  if (postData.status !== "PUBLISHED") delete postData.publishedAt;

  try {
    return await Post.create(postData);
  } catch (error) {
    handlePersistenceError(error);
    throw error;
  }
};

const getAllPosts = async (
  { page = 1, category, tag, search, status } = {},
  actor,
) => {
  const pageNumber = Number(page);
  if (!Number.isSafeInteger(pageNumber) || pageNumber < 1 || pageNumber > 10000) {
    throw new ApiError(400, "Page must be a positive integer.", {
      code: "VALIDATION_ERROR",
      errors: [{
        field: "page",
        message: "Page must be an integer between 1 and 10000.",
      }],
    });
  }

  const cleanCategory = parseStringFilter(category, "category", 100);
  const cleanTag = parseStringFilter(tag, "tag", 100)?.toLowerCase();
  const cleanSearch = parseStringFilter(search, "search", 100);
  const cleanStatus = parseStringFilter(status, "status", 30);
  const role = actor ? getActor(actor).role : null;
  const filters = [getVisibilityFilter(actor)];

  if (cleanCategory) filters.push({ categories: cleanCategory });
  if (cleanTag) filters.push({ tags: cleanTag });
  if (cleanSearch) {
    const escapedSearch = cleanSearch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const searchRegex = new RegExp(escapedSearch, "i");
    filters.push({
      $or: [{ title: searchRegex }, { excerpt: searchRegex }, { content: searchRegex }],
    });
  }
  if (cleanStatus) {
    const normalizedStatus = cleanStatus.toUpperCase();
    if (!POST_STATUSES.includes(normalizedStatus)) {
      throw new ApiError(400, "Status is not supported.", {
        code: "VALIDATION_ERROR",
        errors: [{ field: "status", message: "Status is not supported." }],
      });
    }
    if (role !== "ADMIN" && normalizedStatus !== "PUBLISHED") {
      if (role !== "AUTHOR") {
        throw new ApiError(403, "You are not authorized to filter unpublished posts.");
      }
    }
    filters.push({ status: normalizedStatus });
  }

  const query = filters.length === 1 ? filters[0] : { $and: filters };
  const pageSize = config.POSTS_PER_PAGE;
  const [posts, total] = await Promise.all([
    Post.find(query)
      .sort({ createdAt: -1 })
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize),
    Post.countDocuments(query),
  ]);

  return { page: pageNumber, total, pageSize, posts };
};

const getPublishedPosts = async () =>
  Post.find({ status: "PUBLISHED" }).sort({ publishedAt: -1, createdAt: -1 });

const getPostBySlug = async (slug, actor) => {
  const cleanSlug = parseStringFilter(slug, "slug", 200);
  if (!cleanSlug) {
    throw new ApiError(400, "A valid slug is required.", {
      code: "VALIDATION_ERROR",
    });
  }
  const post = await Post.findOne({
    $and: [{ slug: cleanSlug }, getVisibilityFilter(actor)],
  });
  if (!post) throw new ApiError(404, "Post not found.");
  return post;
};

const getPostById = async (postId, actor) => {
  const id = validateId(postId);
  const post = await Post.findOne({
    $and: [{ _id: id }, getVisibilityFilter(actor)],
  });
  if (!post) throw new ApiError(404, "Post not found.");
  return post;
};

const getRelatedPosts = async (postId, limit = config.RELATED_POSTS_LIMIT) => {
  const post = await getPostById(postId);
  const parsedLimit = Number(limit);
  if (!Number.isSafeInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 10) {
    throw new ApiError(400, "Limit must be an integer between 1 and 10.", {
      code: "VALIDATION_ERROR",
      errors: [{ field: "limit", message: "Limit must be between 1 and 10." }],
    });
  }

  const interests = [];
  if (post.categories.length) interests.push({ categories: { $in: post.categories } });
  if (post.tags.length) interests.push({ tags: { $in: post.tags } });
  if (!interests.length) return [];

  return Post.find({
    _id: { $ne: post._id },
    status: "PUBLISHED",
    $or: interests,
  })
    .sort({ featured: -1, publishedAt: -1 })
    .limit(parsedLimit);
};

const getFeaturedPosts = async () => {
  const featuredPosts = await Post.find({
    status: "PUBLISHED",
    featured: true,
  }).sort({ publishedAt: -1, createdAt: -1 });
  if (featuredPosts.length) return featuredPosts;
  return Post.find({ status: "PUBLISHED" })
    .sort({ publishedAt: -1, createdAt: -1 })
    .limit(2);
};

const getCounts = async (field) =>
  Post.aggregate([
    { $match: { status: "PUBLISHED" } },
    { $unwind: `$${field}` },
    { $group: { _id: `$${field}`, count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
    { $project: { _id: 0, name: "$_id", count: 1 } },
  ]);

const getCategoriesWithCount = () => getCounts("categories");
const getTagsWithCount = () => getCounts("tags");

const updatePost = async (postId, updates, actor) => {
  const { post, actor: authenticatedActor } = await getEditablePost(postId, actor);
  const postData = validatePostInput(updates, {
    partial: true,
    isAdmin: authenticatedActor.role === "ADMIN",
  });
  if (Object.keys(postData).length === 0) {
    throw new ApiError(400, "At least one editable post field is required.", {
      code: "VALIDATION_ERROR",
    });
  }
  if (
    postData.title &&
    postData.title !== post.title &&
    postData.slug === undefined
  ) {
    postData.slug = createUniqueSlug(postData.title);
  }
  const nextStatus = postData.status || post.status;
  const nextScheduledAt = postData.scheduledAt ?? post.scheduledAt;
  if (nextStatus === "SCHEDULED" || postData.scheduledAt !== undefined) {
    validateSchedule(nextStatus, nextScheduledAt);
  }
  if (nextStatus === "PUBLISHED" && !postData.publishedAt && !post.publishedAt) {
    postData.publishedAt = new Date();
  }
  const update = { $set: postData };
  if (nextStatus !== "SCHEDULED" && post.scheduledAt) {
    update.$unset = { scheduledAt: 1 };
  }

  try {
    return await Post.findByIdAndUpdate(
      post._id,
      update,
      { new: true, runValidators: true },
    );
  } catch (error) {
    handlePersistenceError(error);
    throw error;
  }
};

const deletePost = async (postId, actor) => {
  const { post } = await getEditablePost(postId, actor);
  await post.deleteOne();
  await Comment.deleteMany({ postId: post._id });
};

const togglePostMembership = async (postId, actor, field) => {
  const id = validateId(postId);
  const { id: userId } = getActor(actor);
  const filter = { _id: id, status: "PUBLISHED" };
  const added = await Post.updateOne(
    { ...filter, [field]: { $ne: userId } },
    { $addToSet: { [field]: userId } },
  );
  let isActive = added.matchedCount > 0;

  if (!isActive) {
    const removed = await Post.updateOne(filter, { $pull: { [field]: userId } });
    if (!removed.matchedCount) throw new ApiError(404, "Post not found.");
  }

  const post = await Post.findOne(filter).select(field);
  if (!post) throw new ApiError(404, "Post not found.");
  return {
    [field === "likes" ? "liked" : "bookmarked"]: isActive,
    count: post[field].length,
  };
};

const toggleLike = (postId, actor) =>
  togglePostMembership(postId, actor, "likes");

const toggleBookmark = (postId, actor) =>
  togglePostMembership(postId, actor, "bookmarks");

const incrementViews = async (postId) => {
  const id = validateId(postId);
  const post = await Post.findOneAndUpdate(
    { _id: id, status: "PUBLISHED" },
    { $inc: { views: 1 } },
    { new: true, projection: { views: 1 } },
  );
  if (!post) throw new ApiError(404, "Post not found.");
  return { views: post.views };
};

const setFeatured = async (postId, featured, actor) => {
  getActor(actor, ["ADMIN"]);
  if (typeof featured !== "boolean") {
    throw new ApiError(400, "Featured must be a boolean.", {
      code: "VALIDATION_ERROR",
      errors: [{ field: "featured", message: "Featured must be a boolean." }],
    });
  }
  const id = validateId(postId);
  const post = await Post.findByIdAndUpdate(
    id,
    { $set: { featured } },
    { new: true, runValidators: true },
  );
  if (!post) throw new ApiError(404, "Post not found.");
  return post;
};

const setStatus = async (postId, status, scheduledAt, actor) => {
  getActor(actor, ["ADMIN"]);
  if (typeof status !== "string") {
    throw new ApiError(400, "Status is required.", {
      code: "VALIDATION_ERROR",
      errors: [{ field: "status", message: "Status is required." }],
    });
  }
  const statusPayload = { status };
  if (scheduledAt !== undefined) statusPayload.scheduledAt = scheduledAt;
  const postData = validatePostInput(statusPayload, {
    partial: true,
    isAdmin: true,
  });
  const id = validateId(postId);
  const existingPost = await Post.findById(id);
  if (!existingPost) throw new ApiError(404, "Post not found.");
  const effectiveScheduledAt = postData.scheduledAt ?? existingPost.scheduledAt;
  validateSchedule(postData.status, effectiveScheduledAt);
  if (postData.status === "SCHEDULED") {
    postData.scheduledAt = effectiveScheduledAt;
  } else {
    delete postData.scheduledAt;
  }
  if (postData.status === "PUBLISHED" && !existingPost.publishedAt) {
    postData.publishedAt = new Date();
  }
  const update = { $set: postData };
  if (postData.status !== "SCHEDULED") update.$unset = { scheduledAt: 1 };
  const post = await Post.findByIdAndUpdate(
    id,
    update,
    { new: true, runValidators: true },
  );
  if (!post) throw new ApiError(404, "Post not found.");
  return post;
};

const publishDuePosts = async (now = new Date()) => {
  const result = await Post.updateMany(
    { status: "SCHEDULED", scheduledAt: { $lte: now } },
    {
      $set: { status: "PUBLISHED", publishedAt: now },
      $unset: { scheduledAt: 1 },
    },
  );
  return result.modifiedCount;
};

module.exports = {
  createPost,
  getAllPosts,
  getPublishedPosts,
  getPostBySlug,
  getPostById,
  getRelatedPosts,
  getFeaturedPosts,
  getCategoriesWithCount,
  getTagsWithCount,
  updatePost,
  deletePost,
  toggleLike,
  toggleBookmark,
  incrementViews,
  setFeatured,
  setStatus,
  publishDuePosts,
};
