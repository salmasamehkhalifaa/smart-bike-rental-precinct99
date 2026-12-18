import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Smart Bike Rental',
        short_name: 'SmartBike',
        theme_color: '#B8812A',
        background_color: '#F7F5F0',
        display: 'standalone',
        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: '/icons/maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        runtimeCaching: [
          {
            // Prefer fresh responses for station data.
            urlPattern: /^https?:\/\/[^/]+\/api\/stations\/?(?:\?.*)?$/i,
            method: 'GET',
            handler: 'NetworkFirst',
          },
          {
            // Prefer fresh responses for bike data.
            urlPattern: /^https?:\/\/[^/]+\/api\/bikes\/?(?:\?.*)?$/i,
            method: 'GET',
            handler: 'NetworkFirst',
          },
          {
            // Prefer fresh responses for the signed-in user profile.
            urlPattern: /^https?:\/\/[^/]+\/api\/users\/me\/?(?:\?.*)?$/i,
            method: 'GET',
            handler: 'NetworkFirst',
          },
          {
            // Prefer fresh responses for rental history.
            urlPattern: /^https?:\/\/[^/]+\/api\/rentals\/history\/?(?:\?.*)?$/i,
            method: 'GET',
            handler: 'NetworkFirst',
          },
          {
            // Revalidate OpenStreetMap tile images in the background.
            urlPattern: /^https:\/\/(?:[abc]\.)?tile\.openstreetmap\.org\/\d+\/\d+\/\d+\.png(?:\?.*)?$/i,
            method: 'GET',
            handler: 'StaleWhileRevalidate',
          },
        ],
      },
    }),
  ],
})
