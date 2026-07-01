import { api } from './client';

export const statsApi = {
  summary: (range, date) => api.get(`/stats/summary?range=${range}&date=${date}`),
  me: () => api.get('/stats/me'),
  myHistory: () => api.get('/stats/me/history'),
};
