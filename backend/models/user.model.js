const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    username : {
        type: String,
        unique: true, 
        required: true, 
        trim: true
    },
    email: {
        type: String,
        unqiue: true,
        required: true,
        lowercase: true, 
        trim: true
    },
    password_hash: {
        type: String, 
        trim: true, 
        required: true
    },
    role: {
        type: String,
        enum: ["ADMIN", "AUTHOR", "READER"],
        default: "AUTHOR", 
        required: true,
        trim: true
    },
    gender: {
        type: String,
        enum: ["MALE", "FEMALE", "OTHER", "NONE"],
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
        trim: true
    },
    status: {
        type: Boolean,
        trim: true
    },
    socials: {
        twitter: {type: String, trim: true},
        linkedin: {type: String, trim: true},
        github: {type: String, trim: true},
        portfolio: {type: String, trim: true}
    }
},
{
    timestamps: true
});

module.exports = mongoose.model("user", userSchema);