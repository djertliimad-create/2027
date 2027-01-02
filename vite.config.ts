import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import { VitePWA } from 'vite-plugin-pwa'
import { catalog } from './scripts/catalog.ts'
import { marks, packs, vault } from './scripts/vault.ts'
/** ترويسات الأمان لنسخة الخادم: Cloudflare تقرأ ملف _headers من مجلد الموقع */
const HEADERS = `/*
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://i.ytimg.com; font-src 'self' data:; connect-src 'self' blob:; worker-src 'self' blob:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Strict-Transport-Security: max-age=31536000
  Permissions-Policy: geolocation=(), microphone=(), payment=()
`
export default defineConfig(({ mode }) => ({
  base: './',
  define: mode === 'server' ? { __PACKS__: JSON.stringify(marks(packs())) } : {},
  plugins: [mode === 'server' && vault(), mode === 'server' && { name: 'server-headers', generateBundle() { this.emitFile({ type: 'asset', fileName: '_headers', source: HEADERS }) } } satisfies Plugin, catalog(), react(), VitePWA({
    injectRegister: false, registerType: 'autoUpdate',
    manifest: { name: 'المسار الصحيح — فيزياء البكالوريا', short_name: 'المسار الصحيح', lang: 'ar', dir: 'rtl', start_url: './', display: 'standalone', background_color: '#edf4f1', theme_color: '#edf4f1', icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icon-192.png', sizes: '192x192', type: 'image/png' }] },
    workbox: { globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2}'], maximumFileSizeToCacheInBytes: 4e6, navigateFallbackDenylist: [/\.pdf$/, /^\/api\//] },
  })],
  build: { chunkSizeWarningLimit: 900 },
  // بعض الاختبارات تؤلف أوراقا كاملة: مهلة أوسع للأجهزة البطيئة
  test: { testTimeout: 20000 },
}))
