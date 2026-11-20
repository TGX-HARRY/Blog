const mongoose = require("mongoose");
const { urlValidator } = require("../utils/validator");

const UserSchema = new mongoose.Schema({
    username : {
        type: String,
        unique: true, 
        required: true, 
        trim: true,
        minlength: 3,
        maxlength:30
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
    role: {
        type: String,
        enum: ["ADMIN", "AUTHOR", "READER"],
        default: "AUTHOR",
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
        trim: true
    },
    bio: {
        type: String,
        trim: true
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
  { createdAt: 1 },
  {
    expireAfterSeconds: 86400, 
    partialFilterExpression: { isEmailVerified: false },
  },
);

module.exports = mongoose.model("User", UserSchema);