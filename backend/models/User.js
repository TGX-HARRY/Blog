// models/User.js
// Persistent JSON file based User store (replaces previous in-memory version)
const fs = require('fs');
const path = require('path');

const DATA_FILE = path.resolve(__dirname, '..', 'data', 'users.json');
const SEED_FILE = path.resolve(__dirname, '..', 'data', 'seedUsers.js');

// Load users from JSON file; if missing, initialize from seed
function loadUsers() {
  if (!fs.existsSync(DATA_FILE)) {
    const seed = require(SEED_FILE);
    fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2));
  }
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(raw);
}

function saveUsers(users) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(users, null, 2));
}

let users = loadUsers();

const User = {
  findAll() {
    return users;
  },
  findById(id) {
    return users.find(u => u.id === id) || null;
  },
  findByEmail(email) {
    const lowered = email.toLowerCase();
    return users.find(u => u.email.toLowerCase() === lowered) || null;
  },
  create(data) {
    const now = new Date().toISOString();
    const newUser = {
      id: `user-${Date.now()}`,
      name: data.name?.trim() || 'Unnamed',
      email: data.email?.trim().toLowerCase(),
      role: data.role || 'reader',
      bio: data.bio || '',
      avatarUrl: data.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(data.name)}`,
      socialLinks: data.socialLinks || {},
      status: 'active',
      createdAt: now,
    };
    users.push(newUser);
    saveUsers(users);
    return newUser;
  },
  update(id, updates) {
    const idx = users.findIndex(u => u.id === id);
    if (idx === -1) return null;
    users[idx] = { ...users[idx], ...updates };
    saveUsers(users);
    return users[idx];
  },
  reset() {
    const seed = require(SEED_FILE);
    users = JSON.parse(JSON.stringify(seed));
    saveUsers(users);
  },
};

module.exports = User;
