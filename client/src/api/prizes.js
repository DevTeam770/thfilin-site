import { api } from './client';

export const prizesApi = {
  list: () => api.get('/prizes'),
  create: (data) => api.post('/prizes', data),
  update: (id, data) => api.patch(`/prizes/${id}`, data),
  remove: (id) => api.del(`/prizes/${id}`),
};
