self.addEventListener('sync', (event) => {
  if (event.tag === 'practice-sync')
    event.waitUntil(
      self.clients
        .matchAll({ type: 'window', includeUncontrolled: true })
        .then((clients) => {
          for (const client of clients) client.postMessage('practice-sync');
        }),
    );
});
