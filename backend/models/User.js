// models/User.js
// In-memory User model.
// TODO: Replace with Mongoose/Sequelize when connecting a real database.

const SEED_USERS = require('../data/seedUsers');

// Deep-clone seed data so mutations don't contaminate the original array
let users = JSON.parse(JSON.stringify(SEED_USERS));

const User = {
  findAll() {
    return users;
  },

  findById(id) {
    return users.find((u) => u.id === id) || null;
  },

  findByEmail(email) {
    return users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
  },

  create(data) {
    const now = new Date().toISOString();
    const newUser = {
      id: `user-${Date.now()}`,
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      role: data.role || 'reader',
      bio: data.bio || 'New reader on InkSpace.',
      avatarUrl: data.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(data.name)}`,
      socialLinks: data.socialLinks || {},
      status: 'active',
      createdAt: now,
    };

    users.push(newUser);
    return newUser;
  },

  update(id, updates) {
    const index = users.findIndex((u) => u.id === id);
    if (index === -1) return null;

    users[index] = { ...users[index], ...updates };
    return users[index];
  },

  /** Reset store back to seed data (useful for testing) */
  reset() {
    users = JSON.parse(JSON.stringify(SEED_USERS));
  },
};

module.exports = User;
