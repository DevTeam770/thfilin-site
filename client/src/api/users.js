import { api } from './client';

export const usersApi = {
  list: (role) => api.get(`/users${role ? `?role=${role}` : ''}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.patch(`/users/${id}`, data),
  remove: (id) => api.del(`/users/${id}`),
  uploadPhoto: async (file) => {
    const formData = new FormData();
    formData.append('photo', file);
    const res = await fetch('/api/users/me/photo', {
      method: 'PATCH',
      credentials: 'include',
      body: formData,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error || 'שגיאה בהעלאת תמונה');
    return data;
  },
};
