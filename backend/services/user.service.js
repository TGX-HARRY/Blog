const mongoose = require("mongoose");
const User = require("../models/user.model");
const ApiError = require("../utils/ApiError");
const { urlValidator } = require("../utils/validator");

const SOCIAL_FIELDS = new Set(["twitter", "github", "linkedin", "website"]);
const PROFILE_FIELDS = new Set([
  "name",
  "username",
  "bio",
  "avatarUrl",
  "socialLinks",
  "gender",
  "contact",
]);

const validateId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(String(id))) {
    throw new ApiError(400, "A valid user ID is required.", {
      code: "INVALID_ID",
    });
  }
  return id;
};

const serializeUser = (user, { includeEmail = false } = {}) => {
  const value = typeof user.toObject === "function" ? user.toObject() : user;
  return {
    id: String(value._id ?? value.id),
    _id: String(value._id ?? value.id),
    username: value.username,
    name: value.displayName || value.username,
    role: value.role,
    status: value.status,
    bio: value.bio || "",
    avatarUrl: value.avatarUrl || "",
    socialLinks: {
      twitter: value.socials?.twitter || "",
      github: value.socials?.github || "",
      linkedin: value.socials?.linkedin || "",
      website: value.socials?.portfolio || "",
    },
    ...(includeEmail && {
      email: value.email,
      isEmailVerified: Boolean(value.isEmailVerified),
    }),
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
  };
};

const listUsers = async ({ page = 1, pageSize = 20 } = {}) => {
  const pageNumber = Number(page);
  const size = Number(pageSize);
  if (!Number.isSafeInteger(pageNumber) || pageNumber < 1) {
    throw new ApiError(400, "Page must be a positive integer.");
  }
  if (!Number.isSafeInteger(size) || size < 1 || size > 100) {
    throw new ApiError(400, "pageSize must be between 1 and 100.");
  }

  const [users, total] = await Promise.all([
    User.find()
      .sort({ createdAt: -1 })
      .skip((pageNumber - 1) * size)
      .limit(size),
    User.countDocuments(),
  ]);
  return {
    users: users.map((user) => serializeUser(user, { includeEmail: true })),
    page: pageNumber,
    pageSize: size,
    total,
    totalPages: Math.ceil(total / size),
  };
};

const getPublicProfile = async (id) => {
  const user = await User.findById(validateId(id)).select(
    "username displayName role status isEmailVerified bio avatarUrl socials createdAt",
  );
  if (!user || user.status !== "ACTIVE" || !user.isEmailVerified) {
    throw new ApiError(404, "User not found.");
  }
  return serializeUser(user);
};

const getProfile = async (id) => {
  const user = await User.findById(validateId(id)).select(
    "username displayName email role status bio avatarUrl socials isEmailVerified createdAt updatedAt",
  );
  if (!user) throw new ApiError(404, "User not found.");
  return serializeUser(user, { includeEmail: true });
};

const updateProfile = async (id, updates, actor) => {
  validateId(id);
  if (!actor || String(actor._id ?? actor.id) !== String(id)) {
    throw new ApiError(403, "You can only update your own profile.");
  }
  if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
    throw new ApiError(400, "Profile data must be an object.");
  }

  const unknownFields = Object.keys(updates).filter(
    (field) => !PROFILE_FIELDS.has(field),
  );
  if (unknownFields.length) {
    throw new ApiError(400, "Profile data contains unsupported fields.", {
      code: "VALIDATION_ERROR",
      errors: unknownFields.map((field) => ({
        field,
        message: "This field cannot be changed here.",
      })),
    });
  }

  const user = await User.findById(id);
  if (!user) throw new ApiError(404, "User not found.");

  if (updates.name !== undefined) {
    if (
      typeof updates.name !== "string" ||
      updates.name.trim().length < 2 ||
      updates.name.trim().length > 80
    ) {
      throw new ApiError(400, "Name must be between 2 and 80 characters.");
    }
    user.displayName = updates.name.trim();
  }
  if (updates.username !== undefined) {
    if (
      typeof updates.username !== "string" ||
      !/^[a-z0-9_]{3,30}$/i.test(updates.username.trim())
    ) {
      throw new ApiError(400, "Username must be 3–30 letters, numbers, or underscores.");
    }
    user.username = updates.username.trim().toLowerCase();
  }
  if (updates.bio !== undefined) {
    if (typeof updates.bio !== "string" || updates.bio.length > 1000) {
      throw new ApiError(400, "Bio must be a string of at most 1000 characters.");
    }
    user.bio = updates.bio.trim();
  }
  if (updates.avatarUrl !== undefined) {
    if (
      typeof updates.avatarUrl !== "string" ||
      (updates.avatarUrl && !urlValidator.validator(updates.avatarUrl))
    ) {
      throw new ApiError(400, "avatarUrl must be an HTTP or HTTPS URL.");
    }
    user.avatarUrl = updates.avatarUrl || undefined;
  }
  if (updates.gender !== undefined) {
    if (
      typeof updates.gender !== "string" ||
      !["MALE", "FEMALE", "OTHER", "NONE"].includes(
        updates.gender.trim().toUpperCase(),
      )
    ) {
      throw new ApiError(400, "Gender value is not supported.");
    }
    user.gender = updates.gender.trim().toUpperCase();
  }
  if (updates.contact !== undefined) {
    if (typeof updates.contact !== "string" || updates.contact.length > 40) {
      throw new ApiError(400, "Contact must be a string of at most 40 characters.");
    }
    user.contact = updates.contact.trim();
  }
  if (updates.socialLinks !== undefined) {
    const links = updates.socialLinks;
    if (!links || typeof links !== "object" || Array.isArray(links)) {
      throw new ApiError(400, "socialLinks must be an object.");
    }
    const invalidLinks = Object.keys(links).filter(
      (field) => !SOCIAL_FIELDS.has(field),
    );
    if (invalidLinks.length) {
      throw new ApiError(400, "socialLinks contains an unsupported field.");
    }
    user.socials = user.socials || {};
    for (const [field, value] of Object.entries(links)) {
      if (
        typeof value !== "string" ||
        (value && !urlValidator.validator(value))
      ) {
        throw new ApiError(400, `${field} must be an HTTP or HTTPS URL.`);
      }
      const schemaField = field === "website" ? "portfolio" : field;
      user.socials[schemaField] = value || undefined;
    }
  }

  await user.save();
  return serializeUser(user, { includeEmail: true });
};

const updateRole = async (id, role, actor) => {
  validateId(id);
  if (actor?.role !== "ADMIN") {
    throw new ApiError(403, "Administrator access is required.");
  }
  if (String(actor._id ?? actor.id) === String(id)) {
    throw new ApiError(400, "Administrators cannot change their own role.");
  }
  if (
    typeof role !== "string" ||
    !["READER", "AUTHOR"].includes(role.trim().toUpperCase())
  ) {
    throw new ApiError(400, "Role must be READER or AUTHOR.");
  }

  const user = await User.findById(id);
  if (!user) throw new ApiError(404, "User not found.");
  if (user.role === "ADMIN") {
    throw new ApiError(403, "Administrator roles cannot be changed through this endpoint.");
  }
  user.role = role.trim().toUpperCase();
  await user.save();
  return serializeUser(user, { includeEmail: true });
};

const updateStatus = async (id, status, actor) => {
  validateId(id);
  if (actor?.role !== "ADMIN") {
    throw new ApiError(403, "Administrator access is required.");
  }
  if (String(actor._id ?? actor.id) === String(id)) {
    throw new ApiError(400, "Administrators cannot change their own status.");
  }
  if (
    typeof status !== "string" ||
    !["ACTIVE", "SUSPENDED", "BANNED"].includes(status.trim().toUpperCase())
  ) {
    throw new ApiError(400, "Status must be ACTIVE, SUSPENDED, or BANNED.");
  }

  const user = await User.findById(id);
  if (!user) throw new ApiError(404, "User not found.");
  if (user.role === "ADMIN") {
    throw new ApiError(403, "Administrator status cannot be changed through this endpoint.");
  }
  user.status = status.trim().toUpperCase();
  await user.save();
  return serializeUser(user, { includeEmail: true });
};

module.exports = {
  listUsers,
  getPublicProfile,
  getProfile,
  updateProfile,
  updateRole,
  updateStatus,
};
