const mongoose = require("mongoose");
const { urlValidator } = require("../utils/validator");

const serSchema = new mongoose.Schema({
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
        validator: urlValidator
    },
    status: {
        type: String,
        enum: ["ACTIVE", "SUSPENDED", "BANNED"],
        uppercase: true,
        default: "ACTIVE"
    },
    socials: {
        twitter: {type: String, trim: true, validator: urlValidator},
        linkedin: {type: String, trim: true, validator: urlValidator},
        github: {type: String, trim: true, validator: urlValidator},
        portfolio: {type: String, trim: true, validator: urlValidator}
    }
},
{
    timestamps: true
});

module.exports = mongoose.model("User", userSchema);