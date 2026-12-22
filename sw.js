'use strict';

const CACHE_NAME = 'ward-marketing-shell-v10';
const SHELL_PATHS = [
  './',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(SHELL_PATHS.map(path => new Request(new URL(path, self.registration.scope)))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith('ward-marketing-shell-') && key !== CACHE_NAME)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (/supabase|\/(?:auth|storage|rest|realtime)(?:\/|$)/i.test(url.hostname + url.pathname)) return;

  const shellUrls = SHELL_PATHS.map(path => new URL(path, self.registration.scope).href);
  if (!shellUrls.includes(url.href)) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(async cache => {
      const cached = await cache.match(request);
      if (cached) return cached;
      return fetch(request);
    })
  );
});
