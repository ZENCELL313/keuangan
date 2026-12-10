// Service Worker Resmi PWA Pembukuan Pribadi (Network-First + Alarm Notification Actions)
self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request).catch(function () {
      return caches.match(event.request);
    })
  );
});

self.addEventListener('notificationclick', function (event) {
  var notif = event.notification;
  var action = event.action || 'open';
  var data = (notif && notif.data) || {};
  notif.close();

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clientList) {
      for (var i = 0; i < clientList.length; i++) {
        var client = clientList[i];
        try {
          client.postMessage({
            type: 'ALARM_NOTIFICATION_ACTION',
            action: action,
            jadwalId: data.jadwalId || null,
          });
        } catch (e) {}
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow((data && data.url) || './');
      }
    })
  );
});
