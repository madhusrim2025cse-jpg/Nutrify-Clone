import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('nutrify_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export function extractErrorMessage(error) {
  if (!error) return 'An unexpected error occurred.';

  if (!error.response) {
    return 'Unable to reach the Nutrify server. Please check that the backend is running.';
  }

  const { status, data } = error.response;

  if (typeof data === 'string' && data.trim()) {
    return data;
  }

  if (data?.message) {
    return data.message;
  }

  if (status === 401) return 'Unauthorized access. Please sign in again.';
  if (status === 403) return 'You do not have permission to perform this action.';
  if (status === 429) return 'Too many requests. Please wait a few minutes and try again.';
  if (status >= 500) return 'Server error occurred. Please try again shortly.';

  return 'Request failed. Please try again.';
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message =
      typeof error.response?.data === 'string'
        ? error.response.data
        : error.response?.data?.message || '';

    const isAuthEndpoint =
      error.config?.url?.includes('/login') || error.config?.url?.includes('/register');

    const isAdminOnlyRejection = message.toLowerCase().includes('only admins');

    if (status === 401 && !isAuthEndpoint && !isAdminOnlyRejection) {
      localStorage.removeItem('nutrify_token');
      window.dispatchEvent(new CustomEvent('nutrify:unauthorized'));
    }

    error.userMessage = extractErrorMessage(error);
    return Promise.reject(error);
  }
);

export default api;

