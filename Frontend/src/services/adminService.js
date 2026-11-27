import apiClient from './apiClient';

export const adminService = {
  async getSettings() {
    const { data } = await apiClient.get('/admin/settings');
    return data;
  },

  async updateSettings(settings) {
    const { data } = await apiClient.put('/admin/settings', settings);
    return data;
  },

  async getStats() {
    const { data } = await apiClient.get('/admin/stats');
    return data;
  },

  async getUserStats() {
    const { data } = await apiClient.get('/stats/me');
    return data;
  },
};

export default adminService;
