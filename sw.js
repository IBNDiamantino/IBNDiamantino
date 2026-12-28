/* IBN Diamantino — Service Worker + Push + Badge
   v5-20261228 — não intercepta áudio/MP3/Supabase Storage (corrige player para todos)
*/
const CACHE_NAME = 'ibn-v5-20261228';
const PRECACHE = [
  './icon-192.png',
  './icon-512.png',
  './manifest.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', event => {
  const data = event.data || {};
  if (data.type === 'SKIP_WAITING') self.skipWaiting();
  if (data.type === 'SET_BADGE') {
    const n = Number(data.count) || 0;
    try {
      if (self.navigator && self.navigator.setAppBadge) {
        if (n > 0) self.navigator.setAppBadge(n).catch(() => {});
        else if (self.navigator.clearAppBadge) self.navigator.clearAppBadge().catch(() => {});
      }
    } catch (e) {}
  }
  if (data.type === 'MOSTRAR_NOTIFICACAO' && data.titulo) {
    event.waitUntil(
      self.registration.showNotification(data.titulo, {
        body: data.corpo || '',
        icon: data.icon || './icon-192.png',
        badge: './icon-192.png',
        data: { url: data.url || './adminpainel.html' },
        tag: data.tag || 'ibn-local'
      })
    );
  }
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // NUNCA cachear / interceptar: YouTube, Google, e QUALQUER áudio/mídia externa
  // (era isso que quebrava o download dos MP3 no player da home)
  const isAudioExt = /\.(mp3|m4a|aac|ogg|wav|flac|webm)(\?|$)/i.test(url.pathname);
  const isSupabaseStorage = url.hostname.includes('supabase.co') && url.pathname.includes('/storage/');
  const isMediaHost =
    url.hostname.includes('googleapis.com') ||
    url.hostname.includes('youtube.com') ||
    url.hostname.includes('ytimg.com') ||
    url.hostname.includes('ggpht.com') ||
    url.hostname.includes('googleusercontent.com') ||
    url.hostname.includes('supabase.co') ||
    url.hostname.includes('r2.dev') ||
    url.hostname.includes('cloudflarestorage.com') ||
    url.hostname.includes('firebasestorage');

  if (isAudioExt || isSupabaseStorage || isMediaHost) {
    // Rede pura — sem passar pelo cache do SW
    event.respondWith(fetch(req));
    return;
  }

  const isDoc = req.mode === 'navigate' ||
    (url.origin === self.location.origin && /\.(html?|js|css)(\?|$)/i.test(url.pathname));

  // HTML / JS / CSS do site → network-first (sempre tenta rede, grava no cache para offline)
  if (isDoc) {
    event.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
    );
    return;
  }

  // Demais recursos do próprio site (imagens, fontes etc.) → cache-first
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req).then(cached => cached || fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => cached))
    );
    return;
  }

  // Qualquer outra origem: só rede
  event.respondWith(fetch(req));
});

function parsePushPayload(event) {
  let data = {};
  try {
    if (event.data) {
      data = event.data.json ? event.data.json() : JSON.parse(event.data.text());
    }
  } catch (e) {
    try {
      data = { body: event.data && event.data.text ? event.data.text() : 'Nova notificação' };
    } catch (e2) {
      data = { body: 'Nova notificação' };
    }
  }
  // FCM sometimes nests notification
  if (data.notification) {
    data.title = data.title || data.notification.title;
    data.body = data.body || data.notification.body;
  }
  return data || {};
}

self.addEventListener('push', event => {
  const data = parsePushPayload(event);
  const title = data.title || 'IBN Diamantino';
  const body = data.body || data.detalhe || 'Você tem um novo aviso da gestão';
  const url = data.url || data.link || './gestao-membros.html';
  const tag = data.tag || data.id || 'ibn-notif';
  const badgeCount = data.badge != null ? Number(data.badge) : 1;

  const options = {
    body: body,
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: tag,
    renotify: true,
    data: { url: url, tipo: data.tipo || '', id: data.id || tag },
    vibrate: [120, 60, 120],
    actions: [
      { action: 'abrir', title: 'Abrir' },
      { action: 'fechar', title: 'Fechar' }
    ]
  };

  event.waitUntil((async () => {
    try {
      if (self.navigator && self.navigator.setAppBadge && badgeCount > 0) {
        await self.navigator.setAppBadge(badgeCount);
      }
    } catch (e) {}
    await self.registration.showNotification(title, options);
  })());
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  if (event.action === 'fechar') return;

  const target = (event.notification.data && event.notification.data.url) || './gestao-membros.html';
  const abs = new URL(target, self.registration.scope).href;

  event.waitUntil((async () => {
    const all = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of all) {
      if (client.url.indexOf(self.registration.scope) === 0 && 'focus' in client) {
        await client.focus();
        try {
          client.postMessage({ type: 'IBN_NOTIF_CLICK', url: abs, data: event.notification.data });
        } catch (e) {}
        return;
      }
    }
    if (clients.openWindow) await clients.openWindow(abs);
  })());
});
