// ملفات PDF لكل وحدة من صفحات الطباعة: VITE_PDF=1 npm run build ثم npm run pdf  ←  dist/pdf/*.pdf
// يحتاج إلى Playwright و Chromium مثبتين على الجهاز (npx playwright install chromium)
import { createServer } from 'http'
import { createRequire } from 'module'
import { existsSync, mkdirSync, readFileSync, statSync } from 'fs'
import { extname } from 'path'
const root = new URL('..', import.meta.url).pathname, { chromium } = createRequire(import.meta.url)('playwright')
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png' }
const srv = createServer((q, r) => { const p = `${root}dist${q.url.split('?')[0].replace(/\/$/, '/index.html')}`; if (!existsSync(p)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': mime[extname(p)] ?? 'application/octet-stream' }).end(readFileSync(p)) }).listen(0)
const only = process.argv.slice(2), docs = ['course', 'summary', 'exercises'], jobs = [1, 2, 3, 4, 5, 6, 7].flatMap((n) => docs.map((d) => [n, d])).filter(([n, d]) => !only.length || only.includes(`${n}`) || only.includes(d) || only.includes(`${n}/${d}`))
// خط ثابت بدل المتغير: المتغير يُضمَّن في الملف رسوما فيتضاعف حجمه ولا يُنسخ نصه جيدا
const range = { arabic: 'U+0600-06FF,U+0750-077F,U+200C-200E,U+2010-2011,U+FB50-FDFF,U+FE70-FEFC', latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02DC,U+2000-200B,U+2012-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215' }
const faces = [400, 500, 600, 700].flatMap((w) => Object.entries(range).map(([k, r]) => `@font-face{font-family:R;font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(`${root}node_modules/@fontsource/readex-pro/files/readex-pro-${k}-${w}-normal.woff2`).toString('base64')}) format('woff2');unicode-range:${r}}`)).join('') + "body,.fig text{font-family:R,sans-serif!important}.katex-mathml{display:none!important}"
mkdirSync(`${root}dist/pdf`, { recursive: true })
const b = await chromium.launch(), foot = '<div style="width:100%;font-size:8px;color:#777;padding:0 11mm;display:flex;justify-content:space-between;font-family:sans-serif"><span><span class="pageNumber"></span> / <span class="totalPages"></span></span><span dir="rtl" class="title"></span></div>'
const run = async () => { for (let j; (j = jobs.shift()); ) {
  const [n, d] = j, c = await b.newContext({ serviceWorkers: 'block', viewport: { width: 760, height: 1000 }, colorScheme: 'light' }), p = await c.newPage(), f = `${root}dist/pdf/majal-u${n}-${d}.pdf`
  await p.goto(`http://localhost:${srv.address().port}/#print-${n}/${d}`); await p.waitForSelector('.print .cover'); await p.addStyleTag({ content: faces }); await p.evaluate(async () => { await Promise.all([400, 500, 600, 700].flatMap((w) => [document.fonts.load(`${w} 16px R`, 'ا'), document.fonts.load(`${w} 16px R`, 'a')])); await document.fonts.ready })
  await p.pdf({ path: f, preferCSSPageSize: true, printBackground: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: foot, tagged: false })
  console.log(f.replace(root, ''), (statSync(f).size / 1e6).toFixed(2), 'MB'); await c.close()
} }
await Promise.all([run(), run(), run()]); await b.close(); srv.close()
