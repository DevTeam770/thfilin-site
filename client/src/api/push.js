import { api } from './client';

export const pushApi = {
  vapidPublicKey: () => api.get('/push/vapid-public-key'),
  subscribe: (subscription) => api.post('/push/subscribe', subscription),
  unsubscribe: (endpoint) => api.post('/push/unsubscribe', { endpoint }),
  testDailyReminder: () => api.post('/push/test-daily-reminder'),
};
