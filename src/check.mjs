// node check.mjs 1 2 3 -> goes through the whole timeline of each lesson without drawing the 3D picture; reports script errors, console errors and broken (NaN) positions
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), root = path.dirname(fileURLToPath(import.meta.url)), ids = process.argv.slice(2).map(Number), types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', types[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r); }); await new Promise(r => srv.listen(0, '127.0.0.1', r));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let bad = 0;
for (const id of ids) {
  const tl = JSON.parse(fs.readFileSync(`${root}/build/audio/${id}.json`)), p = await br.newPage(), msg = new Set();
  p.on('pageerror', e => msg.add('error ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.location().url)) msg.add('console ' + m.text()); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await p.waitForFunction('window.ready', null, { timeout: 60000 });
  const r = await p.evaluate(async ([id, tl]) => {
    const { Player } = await import('./player.js'), { LESSONS } = await import('./lessons/index.js'), P = new Player(LESSONS.find(l => l.id === id), tl, document.createElement('canvas')), out = {}; let n = 0; P.R.render = () => { }; P.shadow.render = () => { };
    const T = []; for (let t = 0; t < tl.total; t += .25) T.push(t); for (let t = tl.intro - 1.2; t < tl.intro + .3; t += 1 / 30) T.push(t); T.push(tl.total - 1 / 60);
    for (const t of T.sort((a, b) => a - b)) { try { P.frame(t); n++; let nan = 0; P.sc.traverseVisible(o => { if (o.matrixWorld.elements.some(v => !Number.isFinite(v))) nan++; }); if (nan) out['not a number in ' + nan + ' parts'] ??= t.toFixed(2); } catch (e) { out[e.message + ' ' + (e.stack.split('\n')[2] || '').trim()] ??= t.toFixed(2); } } return { n, out };
  }, [id, tl]); const L = [...msg, ...Object.entries(r.out).map(([m, t]) => `${m} (first at ${t} s)`)]; if (L.length) bad = 1; console.log(id, L.length ? 'BAD ' + L.join(' | ') : 'ok', r.n, 'moments'); await p.close();
}
await br.close(); srv.close(); process.exit(bad);
