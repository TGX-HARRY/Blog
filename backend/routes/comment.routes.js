const express = require("express");
const commentController = require("../controllers/comment.controller");
const {
  authenticate,
  optionalAuthenticate,
  requireRole,
} = require("../middleware/auth.middleware");

const router = express.Router();

router.get(
  "/post/:postId",
  optionalAuthenticate,
  commentController.listByPost,
);
router.get(
  "/",
  authenticate,
  requireRole("ADMIN"),
  commentController.listAll,
);
router.get("/:id", optionalAuthenticate, commentController.getById);

router.post("/", authenticate, commentController.create);
router.put("/:id", authenticate, commentController.update);
router.delete("/:id", authenticate, commentController.remove);
router.patch(
  "/:id/status",
  authenticate,
  requireRole("ADMIN", "AUTHOR"),
  commentController.setVisibility,
);

module.exports = router;
