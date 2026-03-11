import axios from 'axios';
import { clearToken, isTokenExpired } from '../utils/token';

const api = axios.create({

  baseURL: 'http://localhost:62242',// ✅ corrigé
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach token if present and not expired
api.interceptors.request.use(config => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    if (isTokenExpired(token)) {
      clearToken();
      window.location.href = '/login';
      return Promise.reject(new Error('Token expired'));
    }
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// On 401, clear token and redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearToken();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;