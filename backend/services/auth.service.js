const User = require("../models/user.model");
const GoogleNonce = require("../models/googleNonce.model");
const OAuthIdentity = require("../models/oauthIdentity.model");
const RevokedAccessToken = require("../models/revokedAccessToken.model");
const SiteSettings = require("../models/siteSettings.model");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const { OAuth2Client } = require("google-auth-library");
const validator = require("../utils/validator");
const { urlValidator } = validator;
const emailService = require("./email.service");
const ApiError = require("../utils/ApiError");
const { signAccessToken } = require("../utils/authToken");

const MIN_EMAIL_LENGTH = 6;
const MAX_EMAIL_LENGTH = 254;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_REGEX = /^[a-z0-9_]+$/;
const DUMMY_PASSWORD_HASH =
  "$2b$10$CwTycUXWue0Thq9StjUM0uJ8.1m4nO/lN2B6f5q0J7h8k9L0m1N2O";
const googleOAuthClient = new OAuth2Client();
const hashOneTimeToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const sanitizeUser = (userDoc) => {
  const userObj = userDoc.toJSON();
  delete userObj.password_hash;
  delete userObj.isEmailVerified;
  delete userObj.emailVerificationTokenHash;
  delete userObj.emailVerificationExpiresAt;
  delete userObj.passwordResetTokenHash;
  delete userObj.passwordResetExpiresAt;
  userObj.id = String(userObj._id);
  userObj.name = userObj.displayName || userObj.username;
  return userObj;
};

const validatePassword = (errors, password, field = "password") => {
  const hasValidPasswordType =
    typeof password === "string" && password.trim().length > 0;
  if (!hasValidPasswordType) {
    errors.push({ field, message: "Password is required!" });
  } else if (password.length < 6 || Buffer.byteLength(password) > 72) {
    errors.push({
      field,
      message: "Password must be between 6 and 72 characters long!",
    });
  }
  return hasValidPasswordType;
};

const assertRegistrationsAllowed = async () => {
  const settings = await SiteSettings.findOne({ key: "global" })
    .select("allowRegistrations")
    .lean();
  if (settings?.allowRegistrations === false) {
    throw new ApiError(403, "New registrations are currently disabled.", {
      code: "REGISTRATION_DISABLED",
    });
  }
};

const register = async (
  username,
  email,
  password,
  confirmPassword,
  role,
  name,
) => {
  const errors = [];

  let displayName;
  if (name !== undefined) {
    if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 80) {
      errors.push({ field: "name", message: "Name must be between 2 and 80 characters." });
    } else {
      displayName = name.trim();
    }
  }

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

  if (username === undefined && email && !errors.some((error) => error.field === "email")) {
    const source = displayName || email.split("@")[0];
    username = source.toLowerCase().replace(/[^a-z0-9_]/g, "_").replace(/_+/g, "_");
  }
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
  displayName ||= username;

  const hasValidPasswordType = validatePassword(errors, password);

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

  if (errors.length > 0) {
    throw new ApiError(400, "Validation failed!", {
      code: "VALIDATION_ERROR",
      errors,
    });
  }

  const requestedRole = validateGoogleRole(role);
  await assertRegistrationsAllowed();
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
    username,
    displayName,
    email,
    password_hash,
    role: requestedRole,
  });

  if (!createdUser) {
    throw new ApiError(500, "Account creation failed!");
  }

  const verificationToken = crypto.randomBytes(32).toString("base64url");
  createdUser.emailVerificationTokenHash = hashOneTimeToken(verificationToken);
  createdUser.emailVerificationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await createdUser.save();
  await emailService.sendVerificationEmail(email, verificationToken);

  return sanitizeUser(createdUser);
};

const verifyEmail = async (token) => {
  if (typeof token !== "string" || token.length < 32 || token.length > 128) {
    throw new ApiError(400, "A valid verification token is required.", {
      code: "INVALID_VERIFICATION_TOKEN",
    });
  }
  const user = await User.findOneAndUpdate(
    {
      emailVerificationTokenHash: hashOneTimeToken(token),
      emailVerificationExpiresAt: { $gt: new Date() },
    },
    {
      $set: { isEmailVerified: true },
      $unset: {
        emailVerificationTokenHash: 1,
        emailVerificationExpiresAt: 1,
      },
    },
    { new: true, runValidators: true },
  );
  if (!user) {
    throw new ApiError(400, "Verification link is invalid or expired.", {
      code: "INVALID_VERIFICATION_TOKEN",
    });
  }
  return sanitizeUser(user);
};

const resendVerificationEmail = async (email) => {
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) return;
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    "+emailVerificationTokenHash +emailVerificationExpiresAt",
  );
  if (!user || user.isEmailVerified || user.status !== "ACTIVE") return;

  const token = crypto.randomBytes(32).toString("base64url");
  user.emailVerificationTokenHash = hashOneTimeToken(token);
  user.emailVerificationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save();
  await emailService.sendVerificationEmail(user.email, token);
};

const requestPasswordReset = async (email) => {
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) return;
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    "+passwordResetTokenHash +passwordResetExpiresAt",
  );
  if (!user || user.status !== "ACTIVE") return;

  const token = crypto.randomBytes(32).toString("base64url");
  user.passwordResetTokenHash = hashOneTimeToken(token);
  user.passwordResetExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
  await user.save();
  await emailService.sendPasswordResetEmail(user.email, token);
};

const resetPassword = async (token, newPassword, confirmPassword) => {
  const errors = [];
  validatePassword(errors, newPassword, "newPassword");
  validatePassword(errors, confirmPassword, "confirmPassword");
  if (newPassword !== confirmPassword) {
    errors.push({
      field: "confirmPassword",
      message: "Password and confirm password do not match!",
    });
  }
  if (errors.length > 0) {
    throw new ApiError(400, "Validation failed.", {
      code: "VALIDATION_ERROR",
      errors,
    });
  }
  if (typeof token !== "string" || token.length < 32 || token.length > 128) {
    throw new ApiError(400, "Reset link is invalid or expired.", {
      code: "INVALID_RESET_TOKEN",
    });
  }

  const password_hash = await bcrypt.hash(newPassword, 12);
  const user = await User.findOneAndUpdate(
    {
      passwordResetTokenHash: hashOneTimeToken(token),
      passwordResetExpiresAt: { $gt: new Date() },
      status: "ACTIVE",
    },
    {
      $set: { password_hash, passwordChangedAt: new Date() },
      $unset: {
        passwordResetTokenHash: 1,
        passwordResetExpiresAt: 1,
      },
    },
    { new: true, runValidators: true },
  );
  if (!user) {
    throw new ApiError(400, "Reset link is invalid or expired.", {
      code: "INVALID_RESET_TOKEN",
    });
  }
};

const getCurrentUser = async (userId) => {
  const user = await User.findById(userId).select(
    "username displayName email role status bio avatarUrl socials createdAt updatedAt",
  );
  if (!user) throw new ApiError(404, "User not found.");
  return sanitizeUser(user);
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

const validateGoogleRole = (role) => {
  if (role === undefined) return "READER";
  if (typeof role !== "string") {
    throw new ApiError(400, "Role must be READER or AUTHOR.", {
      code: "VALIDATION_ERROR",
    });
  }

  const normalizedRole = role.trim().toUpperCase();
  if (!["READER", "AUTHOR"].includes(normalizedRole)) {
    throw new ApiError(400, "Role must be READER or AUTHOR.", {
      code: "VALIDATION_ERROR",
    });
  }
  return normalizedRole;
};

const hashNonce = (nonce) =>
  crypto.createHash("sha256").update(nonce).digest("hex");

const createGoogleNonce = async () => {
  const nonce = crypto.randomBytes(32).toString("base64url");
  await GoogleNonce.create({
    nonceHash: hashNonce(nonce),
    expiresAt: new Date(Date.now() + 5 * 60 * 1000),
  });
  return nonce;
};

const verifyGoogleCredential = async (credential, nonce) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    throw new ApiError(503, "Google sign-in is not configured.", {
      code: "GOOGLE_AUTH_NOT_CONFIGURED",
    });
  }
  if (
    typeof credential !== "string" ||
    credential.length < 20 ||
    credential.length > 8192
  ) {
    throw new ApiError(400, "A valid Google credential is required.", {
      code: "VALIDATION_ERROR",
      errors: [{ field: "credential", message: "Invalid Google credential." }],
    });
  }

  let payload;
  try {
    const ticket = await googleOAuthClient.verifyIdToken({
      idToken: credential,
      audience: clientId,
    });
    payload = ticket.getPayload();
  } catch (error) {
    if (error.response || error.code) {
      throw new ApiError(503, "Google sign-in is temporarily unavailable.", {
        code: "GOOGLE_AUTH_UNAVAILABLE",
        cause: error,
      });
    }
    throw new ApiError(401, "Google credential is invalid or expired.", {
      code: "GOOGLE_CREDENTIAL_INVALID",
      cause: error,
    });
  }

  if (
    typeof nonce !== "string" ||
    nonce.length < 32 ||
    nonce.length > 128 ||
    !payload ||
    typeof payload.nonce !== "string" ||
    payload.nonce.length !== nonce.length ||
    !crypto.timingSafeEqual(Buffer.from(payload.nonce), Buffer.from(nonce))
  ) {
    throw new ApiError(401, "Google sign-in nonce is invalid or expired.", {
      code: "GOOGLE_NONCE_INVALID",
    });
  }

  const consumedNonce = await GoogleNonce.findOneAndDelete({
    nonceHash: hashNonce(nonce),
    expiresAt: { $gt: new Date() },
  });
  if (!consumedNonce) {
    throw new ApiError(401, "Google sign-in nonce is invalid or expired.", {
      code: "GOOGLE_NONCE_INVALID",
    });
  }

  if (
    !payload ||
    typeof payload.sub !== "string" ||
    typeof payload.email !== "string" ||
    payload.email.length > MAX_EMAIL_LENGTH ||
    payload.email_verified !== true ||
    !EMAIL_REGEX.test(payload.email)
  ) {
    throw new ApiError(401, "Google account must have a verified email.", {
      code: "GOOGLE_EMAIL_NOT_VERIFIED",
    });
  }

  return payload;
};

const createGoogleUsername = async (email, providerUserId) => {
  const base = email
    .split("@")[0]
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 20);
  const safeBase = base.length >= 3 ? base : `user_${base}`.slice(0, 20);
  const identitySuffix = crypto
    .createHash("sha256")
    .update(providerUserId)
    .digest("hex")
    .slice(0, 8);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const randomSuffix =
      attempt === 0
        ? identitySuffix
        : crypto.randomBytes(4).toString("hex");
    const username = `${safeBase.slice(0, 21)}_${randomSuffix}`.slice(0, 30);
    if (!(await User.exists({ username }))) return username;
  }
  throw new ApiError(503, "Unable to create a unique account identifier.", {
    code: "ACCOUNT_CREATION_UNAVAILABLE",
  });
};

const assertAccountCanSignIn = (user) => {
  if (user.status === "SUSPENDED" || user.status === "BANNED") {
    throw new ApiError(403, "User account is suspended or banned!");
  }
};

const loginWithGoogle = async (credential, role, nonce) => {
  const requestedRole = validateGoogleRole(role);
  const googleUser = await verifyGoogleCredential(credential, nonce);
  const email = googleUser.email.trim().toLowerCase();

  let identity = await OAuthIdentity.findOne({
    provider: "google",
    providerUserId: googleUser.sub,
  });
  let user = identity ? await User.findById(identity.userId) : null;

  if (identity && !user) {
    await OAuthIdentity.deleteOne({ _id: identity._id });
    identity = null;
  }

  if (!user) {
    user = await User.findOne({ email });
    if (user) {
      const alreadyLinked = await OAuthIdentity.exists({
        provider: "google",
        userId: user._id,
      });
      if (alreadyLinked) {
        throw new ApiError(409, "A different Google account is already linked.");
      }

      user.isEmailVerified = true;
      await user.save();
    } else {
      await assertRegistrationsAllowed();
      const randomPassword = crypto.randomBytes(48).toString("base64url");
      const username = await createGoogleUsername(email, googleUser.sub);
      const avatarUrl =
        typeof googleUser.picture === "string" &&
        urlValidator.validator(googleUser.picture)
          ? googleUser.picture
          : undefined;
      const displayName =
        typeof googleUser.name === "string" && googleUser.name.trim()
          ? googleUser.name.trim().slice(0, 80)
          : username;

      try {
        user = await User.create({
          username,
          displayName,
          email,
          password_hash: await bcrypt.hash(randomPassword, 12),
          role: requestedRole,
          isEmailVerified: true,
          ...(avatarUrl && { avatarUrl }),
        });
      } catch (error) {
        if (error.code !== 11000) throw error;
        user = await User.findOne({ email });
        if (!user) {
          throw new ApiError(409, "Unable to create this Google account.", {
            code: "ACCOUNT_CONFLICT",
          });
        }
        user.isEmailVerified = true;
        await user.save();
      }
    }

    assertAccountCanSignIn(user);
    try {
      identity = await OAuthIdentity.create({
        provider: "google",
        providerUserId: googleUser.sub,
        userId: user._id,
      });
    } catch (error) {
      if (error.code !== 11000) throw error;
      identity = await OAuthIdentity.findOne({
        provider: "google",
        providerUserId: googleUser.sub,
      });
      if (!identity || !identity.userId.equals(user._id)) {
        throw new ApiError(409, "A different account is linked to Google.");
      }
    }
  }

  assertAccountCanSignIn(user);
  return {
    user: sanitizeUser(user),
    accessToken: signAccessToken(user._id),
  };
};

const revokeAccessToken = async (claims) => {
  if (
    !claims ||
    typeof claims.jti !== "string" ||
    typeof claims.exp !== "number"
  ) {
    throw new ApiError(401, "Authentication token cannot be revoked.");
  }

  try {
    await RevokedAccessToken.create({
      jti: claims.jti,
      expiresAt: new Date(claims.exp * 1000),
    });
  } catch (error) {
    if (error.code !== 11000) throw error;
  }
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

module.exports = {
  login,
  loginWithGoogle,
  createGoogleNonce,
  register,
  verifyEmail,
  resendVerificationEmail,
  requestPasswordReset,
  resetPassword,
  getCurrentUser,
  revokeAccessToken,
  changePassword,
};
