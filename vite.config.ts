/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

const base = process.env.BASE_PATH || '/';

export default defineConfig({
  base,
  devtools: false,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      devOptions: {
        enabled: true,
      },
      includeAssets: ['favicon.png'],
      manifest: {
        name: 'ColorCraft Palette Tool',
        short_name: 'ColorCraft',
        description:
          'Search, convert and save colors. HEX, RGB and HSL with contrast checks.',
        display: 'standalone',
        background_color: '#F5F6F8',
        theme_color: '#F5F6F8',
        icons: [
          { src: 'favicon.png', sizes: '192x192', type: 'image/png' },
          {
            src: 'favicon.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
        ],
      },
    }),
  ],
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
