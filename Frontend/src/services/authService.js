import apiClient from './apiClient';

/**
 * Authentication service using the shared apiClient configured with
 * HttpOnly cookies (`withCredentials: true`).
 */
export const authService = {
  /**
   * Logs in a user. The backend sets an HttpOnly cookie with the JWT accessToken.
   * @param {string} identifier - Email or username
   * @param {string} password - User password
   */
  async login(identifier, password) {
    const { data } = await apiClient.post('/auth/login', { identifier, password });
    return data;
  },

  /**
   * Registers a new user.
   */
  async register({ username, email, password, confirmPassword }) {
    const { data } = await apiClient.post('/auth/register', {
      username,
      email,
      password,
      confirmPassword,
    });
    return data;
  },

  /**
   * Changes the authenticated user's password.
   * Cookie is automatically sent via withCredentials.
   */
  async changePassword({ oldPassword, newPassword, confirmPassword }) {
    const { data } = await apiClient.patch('/auth/changePassword', {
      oldPassword,
      newPassword,
      confirmPassword,
    });
    return data;
  },
};

export default authService;
