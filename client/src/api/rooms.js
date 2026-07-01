import { api } from './client';

export const roomsApi = {
  list: () => api.get('/rooms'),
  create: (data) => api.post('/rooms', data),
  update: (id, data) => api.patch(`/rooms/${id}`, data),
  remove: (id) => api.del(`/rooms/${id}`),
};
