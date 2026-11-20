const express = require("express");
const userController = require("../controllers/user.controller");
const {
  authenticate,
  requireRole,
} = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/me", authenticate, userController.getMe);
router.put("/me", authenticate, userController.updateMe);
router.put("/me/avatar", authenticate, userController.updateAvatarMe);

router.get("/", authenticate, requireRole("ADMIN"), userController.listAll);
router.get("/:id", userController.getById);
router.put("/:id", authenticate, userController.update);
router.put("/:id/avatar", authenticate, userController.updateAvatar);
router.patch(
  "/:id/role",
  authenticate,
  requireRole("ADMIN"),
  userController.updateRole,
);
router.patch(
  "/:id/status",
  authenticate,
  requireRole("ADMIN"),
  userController.updateStatus,
);

module.exports = router;
