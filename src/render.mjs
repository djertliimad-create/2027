// node render.mjs video 1 2 3      -> renders lessons to ../videos
// node render.mjs shots 1 2 3      -> contact sheet stills in build/shots
// node render.mjs at 84 5:9 2:3.5  -> stills of lesson 84, step 5 after 9 s and step 2 after 3.5 s
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn, execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), root = path.dirname(fileURLToPath(import.meta.url)), [mode, ...ids] = process.argv.slice(2), FPS = 60, B = root + '/build';
const { LESSONS } = await import('./lessons/index.js'), sinks = {}; fs.mkdirSync(B + '/shots', { recursive: true }); fs.mkdirSync(B + '/part', { recursive: true }); fs.mkdirSync(root + '/../videos', { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  if (q.method === 'POST') { const b = []; q.on('data', d => b.push(d)); q.on('end', () => { const [, k, n] = q.url.split('/'), d = Buffer.concat(b); if (k === 'shot') { fs.writeFileSync(`${B}/shots/${n}.jpg`, d); r.end(); } else if (sinks[n].write(d)) r.end(); else sinks[n].once('drain', () => r.end()); }); return; }
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', types[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r);
}); await new Promise(r => srv.listen(0, '127.0.0.1', r));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let bad = 0; const when = mode === 'at' ? ids.splice(1).map(x => x.split(':').map(Number)) : [];
for (const id of ids.map(Number)) {
  const L = LESSONS.find(l => l.id === id), name = String(id).padStart(2, '0') + '-' + L.slug, tl = JSON.parse(fs.readFileSync(`${B}/audio/${id}.json`)), p = await br.newPage(), t0 = Date.now();
  p.on('pageerror', e => { console.log(id, 'ERROR', e.stack || e.message); bad = 1; }); p.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.location().url)) { console.log(id, m.text()); bad = 1; } });
  try {
    await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await p.waitForFunction('window.ready', null, { timeout: 30000 }); await p.evaluate(([i, t]) => load(i, t), [id, tl]);
    if (mode === 'shots') { const ts = [tl.intro - 1.3, ...tl.steps.flatMap(([a, b]) => b - a > 7.5 ? [a + (b - a) * .4, b - .6] : [b - .7]), tl.a[0] + 1.3]; for (let i = 0; i < ts.length; i++) await p.evaluate(([t, n]) => shot(t, n), [ts[i], `${name}_${String(i).padStart(2, '0')}`]); console.log(id, name, 'ok', ts.length); }
    else if (mode === 'at') for (const [k, s] of when) await p.evaluate(([t, n]) => shot(t, n), [tl.steps[k - 1][0] + s, `at_${id}_${k}_${s}`]);
    else {
      const out = `${B}/part/${name}.mp4`, ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-', '-i', `${B}/audio/${id}.wav`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23.5', '-g', '240', '-bf', '2', '-pix_fmt', 'yuv420p', '-vf', 'scale=in_range=pc:out_range=tv', '-c:a', 'aac', '-b:a', '112k', '-threads', '2', '-movflags', '+faststart', '-metadata', 'title=' + L.title, out], { stdio: ['pipe', 'inherit', 'inherit'] });
      sinks[id] = ff.stdin; const done = new Promise((r, j) => ff.on('close', c => c ? j(new Error('ffmpeg ' + c)) : r())); const n = Math.round(tl.total * FPS); await p.evaluate(([n, f, k]) => run(0, n, f, k), [n, FPS, id]); ff.stdin.end(); await done; const size = (fs.statSync(out).size / 1e6).toFixed(1); fs.renameSync(out, `${root}/../videos/${name}.mp4`); console.log(id, name, n + ' frames', ((Date.now() - t0) / 1000).toFixed(0) + 's', size + 'MB');
    }
  } catch (e) { console.log(id, 'FAILED', e.message.split('\n').slice(0, 4).join(' | ')); bad = 1; } await p.close();
}
await br.close(); srv.close(); process.exit(bad);
