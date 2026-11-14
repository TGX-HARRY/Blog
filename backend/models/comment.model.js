const mongoose = require("mongoose");

const CommentSchema = new mongoose.Schema({
    postId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post"
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    body: {
        type: String,
        trim: true,
        minlength: 10,
        maxlength: 1000
    },
    status: {
        type: String,
        enum: ["APPROVED", "REJECTED"],
        default: "APPROVED",
        trim: true,
        uppercase: true
    }
},
{
    timestamps: true
});

module.exports = mongoose.model("Comment", CommentSchema);