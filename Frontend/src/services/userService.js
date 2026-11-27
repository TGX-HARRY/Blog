import apiClient from './apiClient';

const normalizeUser = (user) => {
  if (!user) return user;
  return {
    ...user,
    id: String(user.id ?? user._id),
    role: String(user.role || 'reader').toLowerCase(),
    status: String(user.status || 'active').toLowerCase(),
  };
};

/**
 * User service — communicates with the backend REST API.
 *
 * Every method returns a Promise so callers must `await` the result.
 * The backend endpoints live under /api/users (see backend/routes/userRoutes.js).
 */
export const userService = {
  /** GET /api/users */
  async getAllUsers(params = {}) {
    const { data } = await apiClient.get('/users', { params });
    return { ...data, users: (data?.users || []).map(normalizeUser) };
  },

  /** GET /api/users/:id */
  async getUserById(id) {
    const { data } = await apiClient.get(`/users/${id}`);
    return normalizeUser(data);
  },

  /** PUT /api/users/:id */
  async updateUser(_id, updates) {
    const { data } = await apiClient.put('/users/me', updates);
    return normalizeUser(data);
  },

  /** PATCH /api/users/:id/role */
  async updateUserRole(targetUserId, newRole) {
    const { data } = await apiClient.patch(`/users/${targetUserId}/role`, {
      role: newRole.toUpperCase(),
    });
    return normalizeUser(data);
  },

  /** PATCH /api/users/:id/status */
  async updateUserStatus(targetUserId, newStatus) {
    const { data } = await apiClient.patch(`/users/${targetUserId}/status`, {
      status: newStatus.toUpperCase(),
    });
    return normalizeUser(data);
  },

};

// -------------------------------------------------------------
// Avatar‑only update (uses the new backend route)
// -------------------------------------------------------------
export const updateAvatar = async (_userId, avatarUrl) => {
  const { data } = await apiClient.put('/users/me/avatar', { avatarUrl });
  return normalizeUser(data);
};
