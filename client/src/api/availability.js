import { api } from './client';

export const availabilityApi = {
  openSlots: (date, zone) =>
    api.get(`/availability/open-slots?date=${date}${zone ? `&zone=${encodeURIComponent(zone)}` : ''}`),
  mine: (shaliachId, date) =>
    api.get(`/availability/${shaliachId}${date ? `?date=${date}` : ''}`),
  create: (data) => api.post('/availability', data),
  remove: (id) => api.del(`/availability/${id}`),
};
