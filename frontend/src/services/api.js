import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Your computer's LAN IP — update if your network changes
const LAN_IP = '192.168.1.10';

// Auto-detect the correct API URL based on platform
const getBaseUrl = () => {
  if (Platform.OS === 'web') return 'http://localhost:5000/api';
  // On real devices (Expo Go), use LAN IP
  return `http://${LAN_IP}:5000/api`;
};

const BASE_URL = getBaseUrl();


const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('userData');
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

// User API
export const userAPI = {
  getProfile: () => api.get('/user/profile'),
  updateProfile: (data) => api.put('/user/update-profile', data),
  changePassword: (data) => api.post('/user/change-password', data),
  deleteAccount: (data) => api.delete('/user/delete-account', { data }),
  saveArticle: (data) => api.post('/user/save-article', data),
  getSavedArticles: () => api.get('/user/saved-articles'),
  addReadingHistory: (data) => api.post('/user/reading-history', data),
};

// News API
export const newsAPI = {
  getNews: (params) => api.get('/news', { params }),
  summarize: (data) => api.post('/news/summarize', data),
};

// AI API
export const aiAPI = {
  chat: (data) => api.post('/ai/chat', data),
  getWeeklyReport: () => api.get('/ai/weekly-report'),
};

export default api;
