import { api } from './client';

export const requestsApi = {
  create: (data) => api.post('/requests', data),
  list: (query = '') => api.get(`/requests${query}`),
  get: (id) => api.get(`/requests/${id}`),
  approve: (id) => api.patch(`/requests/${id}/approve`),
  complete: (id) => api.patch(`/requests/${id}/complete`),
  cancel: (id) => api.patch(`/requests/${id}/cancel`),
};
