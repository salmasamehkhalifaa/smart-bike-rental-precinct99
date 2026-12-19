import { useSyncExternalStore } from 'react';

function subscribe(callback) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}

// useOnline: true while the browser has a connection, updates automatically.
export function useOnline() {
  return useSyncExternalStore(subscribe, () => navigator.onLine);
}
