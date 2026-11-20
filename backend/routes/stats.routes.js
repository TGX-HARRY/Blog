const express = require("express");
const statsController = require("../controllers/stats.controller");
const {
  authenticate,
  requireRole,
} = require("../middleware/auth.middleware");

const router = express.Router();

router.get(
  "/me",
  authenticate,
  requireRole("AUTHOR", "ADMIN"),
  statsController.getMyStats,
);

module.exports = router;
