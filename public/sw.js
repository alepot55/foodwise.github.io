// The app opens without a network after the first visit. Pages come from the network when there is one,
// so a new release is seen at once; files with a hash in their name never change and come from the cache.
const CACHE = 'foodwise-3';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(
  caches.keys().then((names) => Promise.all(names.filter((n) => n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim()),
));
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  const store = async () => {
    const answer = await fetch(request);
    if (answer.ok) (await caches.open(CACHE)).put(request, answer.clone());
    return answer;
  };
  event.respondWith(
    request.url.includes('/assets/')
      ? caches.match(request).then((hit) => hit ?? store())
      : store().catch(async () => (await caches.match(request)) ?? Response.error()),
  );
});
