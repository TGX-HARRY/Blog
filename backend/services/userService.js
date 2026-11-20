// services/userService.js
// Business logic for User operations.

const User = require('../models/User');

const userService = {
  getAll() {
    return User.findAll();
  },

  getById(id) {
    return User.findById(id);
  },

  create(data) {
    // Check for duplicate email
    const existing = User.findByEmail(data.email);
    if (existing) {
      throw new Error('A user with this email already exists.');
    }
    return User.create(data);
  },

  update(id, updates) {
    const user = User.findById(id);
    if (!user) throw new Error('User not found');

    return User.update(id, updates);
  },

  updateAvatar(id, avatarUrl) {
    const user = User.findById(id);
    if (!user) throw new Error('User not found');
    return User.update(id, { avatarUrl });
  },

  updateRole(targetUserId, newRole, currentAdminId) {
    // Prevent admin from demoting themselves
    if (targetUserId === currentAdminId && newRole !== 'admin') {
      throw new Error('Self-demotion prevention: You cannot remove your own admin access.');
    }
    return User.update(targetUserId, { role: newRole });
  },

  updateStatus(targetUserId, newStatus, currentAdminId) {
    if (targetUserId === currentAdminId && newStatus === 'inactive') {
      throw new Error('You cannot deactivate your own admin account.');
    }
    return User.update(targetUserId, { status: newStatus });
  },
};

module.exports = userService;
