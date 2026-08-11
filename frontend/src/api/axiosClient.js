import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 5000,
});

// Add a request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('eems_token');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If the backend says we're unauthorized (missing/invalid token), clear session and reload
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('eems_user');
      localStorage.removeItem('eems_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
