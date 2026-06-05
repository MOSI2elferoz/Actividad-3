import axios from 'axios';

const STORAGE_KEY = 'syncflow_auth';
const baseURL = import.meta.env?.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL });

try {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    const parsed = JSON.parse(raw);
    if (parsed?.token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${parsed.token}`;
    }
  }
} catch {
  // ignore
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(STORAGE_KEY);
      if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const getProjects = () => api.get('/projects');
export const createProject = (data) => api.post('/projects', data);

export const getTasks = () => api.get('/tasks');
export const createTask = (data) => api.post('/tasks', data);

export const getUsers = () => api.get('/users');
export const getMe = () => api.get('/users/me');

export default api;
