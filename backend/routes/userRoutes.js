// routes/userRoutes.js
// Maps HTTP endpoints to user controller actions.

const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { authenticate } = require('../middleware/auth.middleware');

// --- Standard CRUD ---

router.get('/', userController.listAll);
router.get('/:id', userController.getById);
router.put('/:id', userController.update);

router.put('/:id/avatar', authenticate, userController.updateAvatar);
router.put('/avatar', authenticate, userController.updateAvatar);

router.patch('/:id/role', userController.updateRole);
router.patch('/:id/status', userController.updateStatus);

module.exports = router;
