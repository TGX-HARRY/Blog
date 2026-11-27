import apiClient from './apiClient';

export const uploadService = {
  async uploadImage(file) {
    const body = new FormData();
    body.append('image', file);
    const { data } = await apiClient.post('/uploads/image', body, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
};

export default uploadService;
