const mongoose = require("mongoose");

const ROLE = new Enumerator("ADMIN", "AUTHOR", "READER");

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
        trim: true
    },
    role: {
        type: ROLE, 
        required: true,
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
    createdAt: {
        type: Date,
        required: true,
        trim: true
    },
    updatedAt: {
        type: Date, 
        required: true,
        trim: true
    },
    socials: {
        twitter: {type: String, trim: true},
        linkedin: {type: String, trim: true},
        github: {type: String, trim: true},
        portfolio: {type: String, trim: true}
    }
});

module.exports = mongoose.model("user", userSchema);