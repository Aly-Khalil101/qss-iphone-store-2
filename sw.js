const IMAGE_CACHE_NAME = "qss-image-cache-v1";
const MAX_CACHED_IMAGES = 150;

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames
          .filter(
            (name) =>
              name.startsWith("qss-image-cache-") &&
              name !== IMAGE_CACHE_NAME,
          )
          .map((name) => caches.delete(name)),
      );
      const cache = await caches.open(IMAGE_CACHE_NAME);
      await trimImageCache(cache);
      await self.clients.claim();
    })(),
  );
});

async function trimImageCache(cache) {
  const requests = await cache.keys();
  const excess = requests.length - MAX_CACHED_IMAGES;
  for (let index = 0; index < excess; index++) {
    await cache.delete(requests[index]);
  }
}

async function cacheFirstImage(request) {
  let cache;
  try {
    cache = await caches.open(IMAGE_CACHE_NAME);
    const cachedResponse = await cache.match(request);
    if (cachedResponse) {
      try {
        await cache.delete(request);
        await cache.put(request, cachedResponse.clone());
      } catch (error) {
        console.warn("Could not refresh image cache order.", error);
      }
      return cachedResponse;
    }
  } catch (error) {
    console.warn("Could not read the image cache; using the network.", error);
    return fetch(request);
  }

  const response = await fetch(request);
  if (response.ok || response.type === "opaque") {
    try {
      await cache.put(request, response.clone());
      await trimImageCache(cache);
    } catch (error) {
      console.warn("Could not save an image in the browser cache.", error);
    }
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  const isPublicSupabaseImage =
    url.hostname.endsWith(".supabase.co") &&
    url.pathname.includes("/storage/v1/object/public/store-images/") &&
    /\.(?:avif|bmp|gif|heic|jpe?g|png|svg|webp)$/i.test(url.pathname);
  if (request.destination !== "image" && !isPublicSupabaseImage) return;

  event.respondWith(cacheFirstImage(request));
});
