const User = require("../models/user.model");
const bcrypt = require("bcrypt");
const validator = require("../utils/validator");
const ApiError = require("../utils/ApiError");
const { signAccessToken } = require("../utils/authToken");

const MIN_EMAIL_LENGTH = 6;
const MAX_EMAIL_LENGTH = 254;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_REGEX = /^[a-z0-9_]+$/;
const DUMMY_PASSWORD_HASH =
  "$2b$10$CwTycUXWue0Thq9StjUM0uJ8.1m4nO/lN2B6f5q0J7h8k9L0m1N2O";

const sanitizeUser = (userDoc) => {
  const userObj = userDoc.toJSON();
  delete userObj.password_hash;
  delete userObj.isEmailVerified;
  return userObj;
};

const validatePassword = (errors, password, field = "password") => {
  const hasValidPasswordType =
    typeof password === "string" && password.trim().length > 0;
  if (!hasValidPasswordType) {
    errors.push({ field, message: "Password is required!" });
  } else if (password.length < 6 || password.length > 72) {
    errors.push({
      field,
      message: "Password must be between 6 and 72 characters long!",
    });
  }
  return hasValidPasswordType;
};

const register = async (username, email, password, confirmPassword) => {
  const errors = [];

  // 1. Username rules (Presence -> Format)
  if (typeof username !== "string" || !username.trim()) {
    errors.push({ field: "username", message: "Username is required!" });
  } else {
    username = username.trim().toLowerCase();
    if (
      username.length < 3 ||
      username.length > 30 ||
      !USERNAME_REGEX.test(username)
    ) {
      errors.push({
        field: "username",
        message:
          "Username must be 3–30 characters using letters, numbers, and underscores only!",
      });
    }
  }

  // 2. Email rules (Presence -> Format)
  if (typeof email !== "string" || !email.trim()) {
    errors.push({ field: "email", message: "Email is required!" });
  } else {
    email = email.trim().toLowerCase();
    if (
      email.length < MIN_EMAIL_LENGTH ||
      email.length > MAX_EMAIL_LENGTH ||
      !EMAIL_REGEX.test(email)
    ) {
      errors.push({
        field: "email",
        message: "Please provide a valid email address!",
      });
    }
  }

  // 3. Password rules (Presence -> Length)
  const hasValidPasswordType = validatePassword(errors, password);

  // 4. Confirm Password rules (Presence -> Cross-field match)
  if (
    typeof confirmPassword !== "string" ||
    confirmPassword.trim().length === 0
  ) {
    errors.push({
      field: "confirmPassword",
      message: "Confirm password is required!",
    });
  } else if (hasValidPasswordType && password !== confirmPassword) {
    errors.push({
      field: "confirmPassword",
      message: "Password and confirm password do not match!",
    });
  }

  // Single unified checkpoint before any network/CPU-heavy work
  if (errors.length > 0) {
    throw new ApiError(400, "Validation failed!", {
      code: "VALIDATION_ERROR",
      errors,
    });
  }

  // --- STAGE 3: Async I/O Checks (DNS MX & DB Uniqueness) ---
  const isEmailValid = await validator.hasValidMxRecord(email);
  if (!isEmailValid) {
    throw new ApiError(400, "Email domain cannot receive emails!", {
      code: "INVALID_EMAIL_DOMAIN",
      errors: [
        { field: "email", message: "Email domain cannot receive emails!" },
      ],
    });
  }

  const password_hash = await bcrypt.hash(password, 10);
  const createdUser = await User.create({
    username: username,
    email: email,
    password_hash: password_hash,
  });

  if (!createdUser) {
    throw new ApiError(500, "Account creation failed!");
  }

  return sanitizeUser(createdUser);
};

const login = async (identifier, password) => {
  // 1. Type & Presence Checks
  if (typeof identifier !== "string" || typeof password !== "string") {
    throw new ApiError(400, "Email/Username and Password are required!");
  }

  const normalizedIdentifier = identifier.trim().toLowerCase();
  if (!normalizedIdentifier || password.trim().length === 0) {
    throw new ApiError(400, "Email/Username and Password are required!");
  }

  // 2. Mutual-Exclusion Format Check (avoids unnecessary DB queries on garbage input)
  const isEmail = normalizedIdentifier.includes("@");

  if (isEmail) {
    const isValidEmail =
      normalizedIdentifier.length >= MIN_EMAIL_LENGTH &&
      normalizedIdentifier.length <= MAX_EMAIL_LENGTH &&
      EMAIL_REGEX.test(normalizedIdentifier);

    if (!isValidEmail) {
      throw new ApiError(401, "Invalid credentials!");
    }
  } else {
    const isValidUsername =
      normalizedIdentifier.length >= 3 &&
      normalizedIdentifier.length <= 30 &&
      USERNAME_REGEX.test(normalizedIdentifier);

    if (!isValidUsername) {
      throw new ApiError(401, "Invalid credentials!");
    }
  }

  // 3. Targeted Single-Index Lookup
  const query = isEmail
    ? { email: normalizedIdentifier }
    : { username: normalizedIdentifier };

  const user = await User.findOne(query).select(
    "+password_hash isEmailVerified username email role bio avatarUrl status socials",
  );

  // 4. Constant-Time Password Verification (neutralizes timing attacks)
  const hashToCompare = user ? user.password_hash : DUMMY_PASSWORD_HASH;
  const isPasswordValid = await bcrypt.compare(password, hashToCompare);

  if (!user || !isPasswordValid) {
    throw new ApiError(401, "Invalid credentials!");
  }

  // 5. Account State & Verification Checks
  if (user.status === "SUSPENDED" || user.status === "BANNED") {
    throw new ApiError(403, "User account is suspended or banned!");
  }

  if (!user.isEmailVerified) {
    throw new ApiError(403, "Email not verified!");
  }

  // 6. Strip sensitive fields and return clean user object
  const safeUser = sanitizeUser(user);
  return {
    user: safeUser,
    accessToken: signAccessToken(user._id),
  };
};

const changePassword = async (
  userId,
  oldPassword,
  newPassword,
  confirmPassword,
) => {
  const errors = [];

  // 1. Presence check for oldPassword (avoid applying new length rules to legacy passwords)
  if (typeof oldPassword !== "string" || oldPassword.trim().length === 0) {
    errors.push({
      field: "oldPassword",
      message: "Current password is required!",
    });
  }

  // 2. Full presence + length validation for newPassword and confirmPassword
  validatePassword(errors, newPassword, "newPassword");
  validatePassword(errors, confirmPassword, "confirmPassword");

  if (errors.length > 0) {
    throw new ApiError(400, "Validation failed!", {
      code: "VALIDATION_ERROR",
      errors,
    });
  }

  // 3. Cross-field checks
  if (newPassword !== confirmPassword) {
    errors.push({
      field: "confirmPassword",
      message: "New password and confirm password do not match!",
    });
  }

  if (oldPassword === newPassword) {
    errors.push({
      field: "newPassword",
      message: "Old and new passwords must be different!",
    });
  }

  if (errors.length > 0) {
    throw new ApiError(400, "Validation failed!", {
      code: "VALIDATION_ERROR",
      errors,
    });
  }

  // 4. Fetch user with password_hash
  const user = await User.findById(userId).select("+password_hash");
  if (!user) {
    throw new ApiError(404, "User not found!");
  }

  // 5. Verify current password
  const isOldPasswordValid = await bcrypt.compare(
    oldPassword,
    user.password_hash,
  );
  if (!isOldPasswordValid) {
    throw new ApiError(401, "Current password is incorrect!");
  }

  // 6. Hash and save new password
  user.password_hash = await bcrypt.hash(newPassword, 10);
  user.passwordChangedAt = new Date();
  await user.save();
};

module.exports = { login, register, changePassword };
