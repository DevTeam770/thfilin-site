self.addEventListener('push', (event) => {
  let data = { title: 'תניח לי', body: '' };
  try {
    data = event.data.json();
  } catch {
    // ignore malformed payloads
  }
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/assets/placeholders/logo.svg',
      badge: '/assets/placeholders/logo.svg',
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window' }).then((clientsList) => {
      if (clientsList.length > 0) {
        return clientsList[0].focus();
      }
      return self.clients.openWindow('/');
    })
  );
});
