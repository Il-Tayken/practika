import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 секунд таймаут
});

// Перехватчик для логирования запросов
api.interceptors.request.use(
  (config) => {
    console.log(`🔄 ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ Ошибка запроса:', error);
    return Promise.reject(error);
  }
);

// Перехватчик для логирования ответов
api.interceptors.response.use(
  (response) => {
    console.log(`✅ ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('❌ Ошибка ответа:', error.response?.status, error.message);
    return Promise.reject(error);
  }
);

// Суда
export const vesselAPI = {
  getAll: () => api.get('/vessels'),
  getById: (id) => api.get(`/vessels/${id}`),
  create: (data) => api.post('/vessels', data),
  update: (id, data) => api.put(`/vessels/${id}`, data),
  delete: (id) => api.delete(`/vessels/${id}`),
};

export const voyageAPI = {
  getAll: () => api.get('/voyages'),
  create: (data) => api.post('/voyages', data),
  update: (id, data) => api.put(`/voyages/${id}`, data),
  complete: (id) => api.put(`/voyages/${id}/complete`),
  cancel: (id) => api.put(`/voyages/${id}/cancel`), // ★ ДОЛЖЕН БЫТЬ ★
  getStats: (id) => api.get(`/voyages/${id}/stats`),
  delete: (id) => api.delete(`/voyages/${id}`), // ★ ДОЛЖЕН БЫТЬ ★
};

// Уловы
export const catchAPI = {
  getAll: () => api.get('/catches'),
  getByVoyage: (voyageId) => api.get(`/catches/voyage/${voyageId}`),
  create: (data) => api.post('/catches', data),
  update: (id, data) => api.put(`/catches/${id}`, data),
  delete: (id) => api.delete(`/catches/${id}`), // ★ ДОЛЖЕН БЫТЬ ★
};

// Тестовый запрос
export const testAPI = {
  test: () => api.get('/test'),
};

export default api;