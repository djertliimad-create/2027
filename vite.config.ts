import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
export default defineConfig({
  base: './',
  plugins: [react(), VitePWA({
    injectRegister: false, registerType: 'autoUpdate',
    manifest: { name: 'مجال — فيزياء البكالوريا', short_name: 'مجال', lang: 'ar', dir: 'rtl', start_url: './', display: 'standalone', background_color: '#edf4f1', theme_color: '#edf4f1', icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icon-192.png', sizes: '192x192', type: 'image/png' }] },
    workbox: { globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2}'], maximumFileSizeToCacheInBytes: 4e6, navigateFallbackDenylist: [/\.pdf$/] },
  })],
  build: { chunkSizeWarningLimit: 900 },
})
