const mongoose = require("mongoose");
const {urlValidator} = require("../utils/validator");

const PostSchema = new mongoose.Schema({
    authorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    title: {
        type: String, 
        trim: true,
        required: true,
        unique: true
    },
    slug: {
        type: String,
        unique: true, 
        lowercase: true, 
        trim: true
    },
    content: {
        type: String, 
        trim: true,
        minlength: 200,
        maxlength: 30000
    }, 
    excerpt: {
        type: String, 
        trim: true
    },
    seoTitle: {
        type: String,
        trim: true,
        maxlength: 200
    },
    seoDescription: {
        type: String,
        trim: true,
        maxlength: 320
    },
    coverUrl: {
        type: String, 
        trim: true,
        validate: urlValidator
    },
    tags: [{
        type: String, 
        trim: true,
        lowercase: true
    }],
    categories: [{
        type: String, 
        trim: true,
        lowercase: true,
    }],
    status: {
        type: String,
        enum: ["DRAFT", "PENDING APPROVAL", "SCHEDULED", "PUBLISHED", "REJECTED"],
        default: "PENDING APPROVAL",
        trim: true,
        index: true
    },
    views: {
        type: Number,
        default: 0
    },
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],
    bookmarks: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],
    commentCount: {
        type: Number,
        default: 0
    },
    featured : {
        type: Boolean,
        default: false
    },
    publishedAt : {
        type: Date,
    },
    scheduledAt: {
        type: Date,
    }
},
{
    timestamps: true
});

module.exports = mongoose.model("Post", PostSchema);