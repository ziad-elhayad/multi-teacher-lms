import axios from "axios";

// By default, we use an empty string as API_URL so it relative (e.g. /api/v1)
// This leverages the Next.js rewrites defined in next.config.js to avoid cross-domain cookie issues.
let API_URL = typeof window !== 'undefined' ? '' : (process.env.VITE_API_URL || process.env.NEXT_PUBLIC_API_URL || "https://lms-backend-production-3598.up.railway.app");

// Avoid double /api/v1 if the env var already includes it
if (API_URL.endsWith('/api/v1')) {
  API_URL = API_URL.replace('/api/v1', '');
}

const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  withCredentials: true,
});

// Response Interceptor to unwrap data and handle errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message ||
      (error.code === 'ECONNABORTED' ? 'Request timed out.' : undefined) ||
      (error.message === 'Network Error' ? 'Network error. Please check your connection and CORS settings.' : undefined) ||
      error.message ||
      'An unexpected error occurred.';
    
    const statusCode = error.response?.status;

    // Redirect to login on 401 (client-side only), but leave public pages alone.
    if (statusCode === 401 && typeof window !== 'undefined') {
      const publicPrefixes = ['/login', '/register', '/forgot-password', '/reset-password', '/join'];
      const isPublicPage = publicPrefixes.some((path) => window.location.pathname.startsWith(path));
      if (!isPublicPage) {
        window.location.href = '/login';
      }
    }

    return Promise.reject({ message, statusCode, originalError: error });
  }
);

export default api;
