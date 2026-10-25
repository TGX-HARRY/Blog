import { storageService } from './storageService';

export const userService = {
  getAllUsers() {
    return storageService.get(storageService.KEYS.USERS) || [];
  },

  getUserById(id) {
    const users = this.getAllUsers();
    return users.find((u) => u.id === id) || null;
  },

  updateUser(id, updates) {
    const users = this.getAllUsers();
    const index = users.findIndex((u) => u.id === id);
    if (index === -1) throw new Error('User not found');

    const updatedUser = {
      ...users[index],
      ...updates,
    };

    users[index] = updatedUser;
    storageService.set(storageService.KEYS.USERS, users);

    // If updating current active auth user, update session as well
    const currentAuth = storageService.get(storageService.KEYS.AUTH_USER);
    if (currentAuth && currentAuth.id === id) {
      storageService.set(storageService.KEYS.AUTH_USER, updatedUser);
    }

    return updatedUser;
  },

  updateUserRole(targetUserId, newRole, currentAdminId) {
    if (targetUserId === currentAdminId && newRole !== 'admin') {
      throw new Error('Self-demotion prevention: You cannot remove your own admin access.');
    }
    return this.updateUser(targetUserId, { role: newRole });
  },

  updateUserStatus(targetUserId, newStatus, currentAdminId) {
    if (targetUserId === currentAdminId && newStatus === 'inactive') {
      throw new Error('You cannot deactivate your own admin account.');
    }
    return this.updateUser(targetUserId, { status: newStatus });
  },

  createUser(data) {
    const users = this.getAllUsers();
    const existing = users.find((u) => u.email.toLowerCase() === data.email.toLowerCase());
    if (existing) {
      throw new Error('A user with this email already exists.');
    }

    const newUser = {
      id: `user-${Date.now()}`,
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      role: data.role || 'reader',
      bio: data.bio || 'New reader on InkSpace.',
      avatarUrl: data.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(data.name)}`,
      socialLinks: data.socialLinks || {},
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    storageService.set(storageService.KEYS.USERS, users);
    return newUser;
  },
};
