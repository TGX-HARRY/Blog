import axios from 'axios';

/**
 * Pre-configured Axios instance ready for future backend integration.
 * In frontend-only mode, services communicate with the local storage service,
 * but this client structure enables swapping mock calls for real endpoints seamlessly.
 */
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://api.inkspace.dev/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor to attach simulated auth token if available
apiClient.interceptors.request.use(
  (config) => {
    try {
      const authUser = localStorage.getItem('inkspace_auth_user_v1');
      if (authUser) {
        const user = JSON.parse(authUser);
        // Simulated Bearer token
        config.headers.Authorization = `Bearer demo-token-${user.id}-${user.role}`;
      }
    } catch {
      // ignore
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Graceful error logging
    console.warn('API Client Request Notice:', error.message);
    return Promise.reject(error);
  }
);

export default apiClient;
