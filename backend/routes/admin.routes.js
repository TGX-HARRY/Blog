const express = require("express");
const adminController = require("../controllers/admin.controller");
const {
  authenticate,
  requireRole,
} = require("../middleware/auth.middleware");

const router = express.Router();

router.use(authenticate, requireRole("ADMIN"));
router.get("/settings", adminController.getSettings);
router.put("/settings", adminController.updateSettings);
router.get("/stats", adminController.getStats);

module.exports = router;
