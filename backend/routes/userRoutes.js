// routes/userRoutes.js
// Maps HTTP endpoints to user controller actions.

const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');

// --- Standard CRUD ---

router.get('/', userController.listAll);
router.get('/:id', userController.getById);
router.put('/:id', userController.update);

// -------------------------------------------------------------
// Avatar endpoint – only updates the avatarUrl field
// -------------------------------------------------------------
router.put('/:id/avatar', userController.updateAvatar);

// --- Admin-level actions ---

router.patch('/:id/role', userController.updateRole);
router.patch('/:id/status', userController.updateStatus);

module.exports = router;
