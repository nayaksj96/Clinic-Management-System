import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add JWT token to headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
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
    if (error.response && error.response.status === 403) {
      // You might want to automatically redirect to login or show a session expired message
      console.error('Session expired or unauthorized. Please log in again.');
      // Example: Redirect to login (assuming you have a way to access history/navigate)
      // window.location.href = '/login'; // Or use useNavigate from react-router-dom if accessible
      localStorage.removeItem('token'); // Clear invalid token
      localStorage.removeItem('user'); // Clear user info
      // You would also need to update your AuthContext state
    }
    return Promise.reject(error);
  }
);
export default api;