import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Pages of the React app. Offline, these open from the saved app shell (index.html).
const APP_PAGES =
  /^\/(?:(?:login|register|verify-email|stations|bikes|unlock|ride|history|profile|report|admin)(?:[/?]|$)|\?|$)/

// NetworkFirst: ask the API first, use the saved copy only when the network fails.
// Only complete answers (status 200) are saved.
const networkFirst = (cacheName, urlPattern) => ({
  urlPattern,
  method: 'GET',
  handler: 'NetworkFirst',
  options: {
    cacheName,
    cacheableResponse: { statuses: [200] },
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Smart Bike Rental',
        short_name: 'SmartBike',
        description: 'Find, unlock and return GIU campus bikes from your phone.',
        theme_color: '#B8812A',
        background_color: '#F7F5F0',
        display: 'standalone',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        navigateFallback: 'index.html',
        navigateFallbackAllowlist: [APP_PAGES],
        // Every rule below is for GET only. POST, PATCH and DELETE always go to the network.
        runtimeCaching: [
          {
            // Any other page that cannot be loaded offline shows offline.html.
            urlPattern: ({ request }) => request.mode === 'navigate',
            method: 'GET',
            handler: 'NetworkOnly',
            options: { precacheFallback: { fallbackURL: 'offline.html' } },
          },
          // Stations, the bikes of one station, and the bike list.
          networkFirst('public-data', /^https?:\/\/[^/]+\/api\/stations(?:\/\d+\/bikes)?\/?(?:\?.*)?$/i),
          networkFirst('public-data', /^https?:\/\/[^/]+\/api\/bikes\/?(?:\?.*)?$/i),
          // Profile, ride totals and ride history. Deleted on logout (src/api/privateCache.js).
          networkFirst('private-data', /^https?:\/\/[^/]+\/api\/users\/me(?:\/stats)?\/?(?:\?.*)?$/i),
          networkFirst('private-data', /^https?:\/\/[^/]+\/api\/rentals\/history\/?(?:\?.*)?$/i),
          {
            // Map tiles: show the saved tile and refresh it in the background.
            urlPattern: /^https:\/\/(?:[abc]\.)?tile\.openstreetmap\.org\/\d+\/\d+\/\d+\.png(?:\?.*)?$/i,
            method: 'GET',
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'map-tiles',
              expiration: { maxEntries: 200, maxAgeSeconds: 7 * 24 * 60 * 60 },
            },
          },
        ],
      },
    }),
  ],
})
