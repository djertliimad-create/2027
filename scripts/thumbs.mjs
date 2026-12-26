// يولد صور المعرض public/labs/*.webp من المشاهد الحقيقية.
// npm run dev -- --port 5199   ثم   node scripts/thumbs.mjs [معرف...]   (يتطلب playwright)
import { createRequire } from 'module'
import { writeFileSync } from 'fs'
const { chromium } = createRequire(process.env.PLAYWRIGHT_DIR || import.meta.url)('playwright')
const AT = { kinetics: 0.25, decay: 0.2, nucleus: 0, fission: 0.62, rc: 0.4, rl: 0.6, titration: 0.51, satellite: 0.1, fall: 0.45, projectile: 0.62, incline: 0.5, bohr: 0.66, pile: 0.3, ester: 0.5, spring: 0.06, pendulum: 0.03, rlc: 0.13 }
const ids = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(AT), tags = process.env.TAGS
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const one = async (id) => {
  const p = await b.newPage({ viewport: { width: 640, height: 420 }, deviceScaleFactor: tags ? 1 : 1.5, reducedMotion: 'reduce' })
  p.on('pageerror', (e) => console.log(id, 'ERR', e.message))
  await p.goto(`${process.env.BASE || 'http://localhost:5199/'}#lab-${id}`); await p.addStyleTag({ content: `.stage{position:fixed!important;inset:0;z-index:99}.center{position:static!important;overflow:visible!important}${tags ? '' : '.tags3{display:none!important}'}.bar,.nav{display:none!important}` })
  await p.waitForFunction(() => document.querySelector('.view canvas') && !document.querySelector('.wait'), null, { timeout: 20000 })
  await p.evaluate((t) => { const i = document.querySelector('.time input'); if (i) { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, String(t * 1000)); i.dispatchEvent(new Event('input', { bubbles: true })) } }, AT[id])
  await p.waitForTimeout(700)
  const png = (await p.screenshot()).toString('base64')
  if (tags) writeFileSync(`${tags}/${id}.png`, Buffer.from(png, 'base64'))
  else { const d = await p.evaluate(async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', 0.82) }, png); writeFileSync(new URL(`../public/labs/${id}.webp`, import.meta.url), Buffer.from(d.split(',')[1], 'base64')) }
  await p.close()
}
for (let i = 0; i < ids.length; i += 6) await Promise.all(ids.slice(i, i + 6).map((x) => one(x).catch((e) => console.log(x, 'FAIL', e.message.slice(0, 160)))))
await b.close()
