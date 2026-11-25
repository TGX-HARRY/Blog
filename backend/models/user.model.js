const mongoose = require("mongoose");
const { urlValidator } = require("../utils/validator");

const UserSchema = new mongoose.Schema({
    username : {
        type: String,
        unique: true, 
        required: true, 
        trim: true,
        minlength: 3,
        maxlength:30,
        lowercase: true,
    },
    displayName: {
        type: String,
        trim: true,
        maxlength: 80
    },
    email: {
        type: String,
        unique: true,
        required: true,
        lowercase: true, 
        trim: true
    },
    password_hash: {
        type: String, 
        trim: true, 
        required: true,
        select: false
    },
    passwordChangedAt: {
        type: Date,
        select: false
    },
    emailVerificationTokenHash: {
        type: String,
        select: false
    },
    emailVerificationExpiresAt: {
        type: Date,
        select: false
    },
    passwordResetTokenHash: {
        type: String,
        select: false
    },
    passwordResetExpiresAt: {
        type: Date,
        select: false
    },
    role: {
        type: String,
        enum: ["ADMIN", "AUTHOR", "READER"],
        default: "READER",
        uppercase: true,
        required: true,
        trim: true
    },
    gender: {
        type: String,
        enum: ["MALE", "FEMALE", "OTHER", "NONE"],
        uppercase: true,
        default: "NONE"
    },
    contact: {
        type: String, 
        trim: true,
        maxlength: 20,
    },
    bio: {
        type: String,
        trim: true,
        maxlength: 500,
    },
    avatarUrl: {
        type: String,
        trim: true,
        validate: urlValidator
    },
    status: {
        type: String,
        enum: ["ACTIVE", "SUSPENDED", "BANNED"],
        uppercase: true,
        default: "ACTIVE"
    },
    isEmailVerified: {
        type: Boolean,
        default: false
    },
    socials: {
        twitter: {type: String, trim: true, validate: urlValidator},
        linkedin: {type: String, trim: true, validate: urlValidator},
        github: {type: String, trim: true, validate: urlValidator},
        portfolio: {type: String, trim: true, validate: urlValidator}
    }
},
{
    timestamps: true
});

UserSchema.index(
  { emailVerificationTokenHash: 1 },
  { sparse: true },
);
UserSchema.index(
  { passwordResetTokenHash: 1 },
  { sparse: true },
);
UserSchema.index(
  { createdAt: 1 },
  {
    expireAfterSeconds: 86400, 
    partialFilterExpression: { isEmailVerified: false },
  },
);

module.exports = mongoose.model("User", UserSchema);