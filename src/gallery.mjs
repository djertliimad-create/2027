// node gallery.mjs -> fills the lesson list of ../videos/index.html, writes the poster pictures and the table of ../README.md
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import { LESSONS } from './lessons/index.js'; import { UNITS } from './units.js';
const V = '../videos/', mmss = s => (s = Math.round(s), `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`); fs.mkdirSync(V + 'posters', { recursive: true });
const rows = LESSONS.map(l => {
  const n = String(l.id).padStart(2, '0') + '-' + l.slug, d = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', V + n + '.mp4']), tl = JSON.parse(fs.readFileSync(`build/audio/${l.id}.json`)), k = Math.min(l.poster ?? 3, tl.steps.length), at = tl.steps[k - 1][1] - .8;
  const pic = (s, vf, out) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(s), '-i', V + n + '.mp4', '-frames:v', '1', '-update', '1', '-vf', vf, '-q:v', '4', `${V}posters/${n}${out}.jpg`]);
  pic(at, 'crop=1300:960:0:0,scale=520:384:flags=lanczos', ''); pic(1.8, 'scale=960:540:flags=lanczos', '-title'); return [l.id, l.unit, n, l.title, l.fr, mmss(d), l.steps.map(s => s.p)];
});
const h = fs.readFileSync(V + 'index.html', 'utf8'); fs.writeFileSync(V + 'index.html', h.replace(/(const LESSONS = \[\n)[\s\S]*?(\n\];)/, (_, a, b) => a + rows.map(r => JSON.stringify(r)).join(',\n') + b));
const R = '../README.md', md = fs.readFileSync(R, 'utf8'), t = UNITS.map((u, i) => `### ${u.name}\n\n| الرقم | الدرس | Titre | المدة |\n|---|---|---|---|\n` + rows.filter(r => r[1] === i).map(r => `| ${r[0]} | [${r[3]}](videos/${r[2]}.mp4) | ${r[4]} | ${r[5]} |`).join('\n')).join('\n\n'); fs.writeFileSync(R, md.replace(/(<!-- list -->\n)[\s\S]*?(<!-- end -->)/, (_, a, b) => a + t + '\n' + b)); console.log(rows.length, 'lessons');
