const mongoose = require("mongoose");

const CommentSchema = new mongoose.Schema(
  {
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
      required: [true, "Post is required."],
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required."],
    },
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Comment",
      default: null,
    },
    body: {
      type: String,
      required: [true, "Comment body is required."],
      trim: true,
      maxlength: [1000, "Comment body must be at most 1000 characters."],
    },
    status: {
      type: String,
      enum: ["visible", "hidden"],
      default: "visible",
      lowercase: true,
      trim: true,
    },
  },
  { timestamps: true },
);

CommentSchema.index({ postId: 1, createdAt: 1, _id: 1 });
CommentSchema.index({ parentId: 1, createdAt: 1 });
CommentSchema.index({ userId: 1, createdAt: -1 });

CommentSchema.set("toJSON", {
  transform(_document, value) {
    value.id = value._id.toString();
    value.postId = value.postId.toString();
    value.userId = value.userId.toString();
    value.parentId = value.parentId?.toString() ?? null;
    value.status = value.status === "hidden" ? "hidden" : "visible";
    delete value._id;
    delete value.__v;
    return value;
  },
});

module.exports = mongoose.model("Comment", CommentSchema);
