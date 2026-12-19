import axios from 'axios';
import { clearPrivateCache } from './privateCache.js';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // A wrong password also returns 401 from /auth/..., so those calls must not redirect.
    const isAuthCall = (error.config?.url || '').startsWith('/auth/');

    if (error.response?.status === 401 && !isAuthCall) {
      localStorage.removeItem('token');
      clearPrivateCache();

      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);
export default api;