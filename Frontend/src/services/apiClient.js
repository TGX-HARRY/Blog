import axios from 'axios';

/**
 * Pre-configured Axios instance for backend API communication.
 *
 * Auth Strategy: HttpOnly Cookie
 * - `withCredentials: true` ensures that the browser automatically includes
 *   the HttpOnly `accessToken` cookie (issued by `/api/auth/login`) with
 *   every cross-origin and same-origin API request.
 * - Fabricated `Bearer demo-token-*` Authorization headers have been removed
 *   so requests do not send invalid simulated tokens that override or break
 *   the backend's JWT authentication verification.
 */
const apiClient = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV ? "http://localhost:4000/api" : "/api"),
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

// The API wraps successful JSON responses in { success, data }.
apiClient.interceptors.response.use(
  (response) => {
    if (response.data?.success === true && Object.hasOwn(response.data, 'data')) {
      response.data = response.data.data;
    }
    return response;
  },
  (error) => {
    // Graceful error logging
    if (error.response?.status === 401) {
      console.warn('API Client Unauthorized (401):', error.config?.url);
    } else if (error.code === 'ERR_NETWORK') {
      console.warn('API Client Network Notice: Backend unreachable at', error.config?.baseURL);
    } else {
      console.warn('API Client Request Notice:', error.message);
    }
    return Promise.reject(error);
  }
);

export default apiClient;
