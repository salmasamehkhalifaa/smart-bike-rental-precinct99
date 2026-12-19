// The service worker saves the profile and ride history in this cache (see vite.config.js).
const PRIVATE_CACHE = 'private-data';

// Delete one rider's saved data, so the next person on this device cannot see it.
export async function clearPrivateCache() {
  if (!('caches' in window)) return;
  try {
    await caches.delete(PRIVATE_CACHE);
  } catch {
    // Storage can be blocked in private windows. Logging out must still work.
  }
}
