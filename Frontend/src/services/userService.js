import apiClient from './apiClient';

/**
 * User service — communicates with the backend REST API.
 *
 * Every method returns a Promise so callers must `await` the result.
 * The backend endpoints live under /api/users (see backend/routes/userRoutes.js).
 */
export const userService = {
  /** GET /api/users */
  async getAllUsers() {
    const { data } = await apiClient.get('/users');
    return data;
  },

  /** GET /api/users/:id */
  async getUserById(id) {
    const { data } = await apiClient.get(`/users/${id}`);
    return data;
  },

  /** PUT /api/users/:id */
  async updateUser(id, updates) {
    const { data } = await apiClient.put(`/users/${id}`, updates);
    return data;
  },

  /** PATCH /api/users/:id/role */
  async updateUserRole(targetUserId, newRole, currentAdminId) {
    const { data } = await apiClient.patch(`/users/${targetUserId}/role`, {
      role: newRole,
      adminId: currentAdminId,
    });
    return data;
  },

  /** PATCH /api/users/:id/status */
  async updateUserStatus(targetUserId, newStatus, currentAdminId) {
    const { data } = await apiClient.patch(`/users/${targetUserId}/status`, {
      status: newStatus,
      adminId: currentAdminId,
    });
    return data;
  },

  /** POST /api/users */
  async createUser(userData) {
    const { data } = await apiClient.post('/auth/register', userData);
    return data;
  },
};

// -------------------------------------------------------------
// Avatar‑only update (uses the new backend route)
// -------------------------------------------------------------
export const updateAvatar = async (userId, avatarUrl) => {
  const { data } = await apiClient.put(`/users/${userId}/avatar`, { avatarUrl });
  return data;
};
