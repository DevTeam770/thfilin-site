import { api } from './client';

export const updatesApi = {
  list: () => api.get('/updates'),
  create: (data) => api.post('/updates', data),
  update: (id, data) => api.patch(`/updates/${id}`, data),
  remove: (id) => api.del(`/updates/${id}`),
};
