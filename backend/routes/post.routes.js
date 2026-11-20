const express = require("express");
const postController = require("../controllers/post.controller");
const {
  authenticate,
  optionalAuthenticate,
  requireRole,
} = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/published", optionalAuthenticate, postController.listPublished);
router.get("/featured", optionalAuthenticate, postController.listFeatured);
router.get("/categories", optionalAuthenticate, postController.getCategories);
router.get("/tags", optionalAuthenticate, postController.getTags);
router.get("/slug/:slug", optionalAuthenticate, postController.getBySlug);

router.get("/", optionalAuthenticate, postController.list);
router.get("/:id/related", optionalAuthenticate, postController.getRelated);
router.get("/:id", optionalAuthenticate, postController.getById);

router.post(
  "/",
  authenticate,
  requireRole("AUTHOR", "ADMIN"),
  postController.create,
);
router.put(
  "/:id",
  authenticate,
  requireRole("AUTHOR", "ADMIN"),
  postController.update,
);
router.delete(
  "/:id",
  authenticate,
  requireRole("AUTHOR", "ADMIN"),
  postController.remove,
);

router.post("/:id/like", authenticate, postController.toggleLike);
router.post("/:id/bookmark", authenticate, postController.toggleBookmark);
router.post("/:id/view", postController.incrementViews);
router.patch(
  "/:id/featured",
  authenticate,
  requireRole("ADMIN"),
  postController.setFeatured,
);
router.patch(
  "/:id/status",
  authenticate,
  requireRole("ADMIN"),
  postController.setStatus,
);

module.exports = router;
