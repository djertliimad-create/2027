// نسخة من ملف واحد: node scripts/single.mjs  ←  dist/almassar.html (تفتح بنقرتين ودون إنترنت)
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'fs'
import { build } from 'vite'
import react from '@vitejs/plugin-react'
import { catalog } from './catalog.ts'
const root = new URL('..', import.meta.url).pathname, b64 = (f) => readFileSync(f).toString('base64')
const woff2only = { name: 'woff2-only', enforce: 'pre', transform: (c, id) => (id.includes('katex') && id.endsWith('.css') ? c.replace(/,url\([^)]*\.(woff|ttf)\) format\("[a-z]+"\)/g, '') : null) }
const out = await build({ root, configFile: false, logLevel: 'warn', base: './', plugins: [woff2only, catalog(), react()], build: { write: false, copyPublicDir: false, assetsInlineLimit: () => true, cssCodeSplit: false, chunkSizeWarningLimit: 9e3, rolldownOptions: { output: { codeSplitting: false } } } })
const files = [out].flat()[0].output, js = files.filter((f) => f.type === 'chunk'), css = files.find((f) => f.fileName.endsWith('.css'))
if (js.length !== 1) throw new Error(`expected one script, got ${js.length}`)
const img = Object.fromEntries(readdirSync(`${root}public/labs`).map((f) => [f.replace('.webp', ''), `data:image/webp;base64,${b64(`${root}public/labs/${f}`)}`]))
const safe = (s) => s.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--')
const html = readFileSync(`${root}index.html`, 'utf8')
  .replace(/<link rel="icon"[^>]*>/, `<link rel="icon" href="data:image/svg+xml;base64,${b64(`${root}public/icon.svg`)}">`)
  .replace(/<script src="\.?\/look\.js"><\/script>/, () => `<script>${readFileSync(`${root}public/look.js`, 'utf8')}</script>`)
  .replace('</head>', () => `<style>${css.source}</style>\n</head>`)
  .replace(/<script type="module"[^>]*><\/script>/, () => `<script>window.majalImages=${JSON.stringify(img)}</script>\n<script type="module">${safe(js[0].code)}</script>`)
mkdirSync(`${root}dist`, { recursive: true }); writeFileSync(`${root}dist/almassar.html`, html)
console.log(`dist/almassar.html ${(html.length / 1e6).toFixed(1)} MB; other files: ${files.filter((f) => f !== js[0] && f !== css).map((f) => f.fileName).join(', ') || 'none'}`)
