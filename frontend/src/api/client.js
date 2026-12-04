import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('agri_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle session expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Don't auto-redirect if checking auth or on login page
      const isAuthCheck = error.config.url.includes('/auth/me') || error.config.url.includes('/auth/login');
      if (!isAuthCheck) {
        localStorage.removeItem('agri_token');
        localStorage.removeItem('agri_user');
        window.location.href = `${import.meta.env.BASE_URL}login?session_expired=true`;
      }
    }
    return Promise.reject(error);
  }
);

export default api;
