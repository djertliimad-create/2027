// Pictures of the written lessons: one still per step of every video, stacked in one file per lesson (videos/steps/<file>.webp).
// node src/steps.mjs [id…]   needs the finished videos, src/build/texts.json, src/build/audio, ffmpeg and ImageMagick
import { readFileSync, readdirSync, mkdirSync, rmSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const run = promisify(execFile), src = fileURLToPath(new URL('.', import.meta.url)), vid = src + '../videos/', out = vid + 'steps/', tmp = tmpdir() + '/steps-' + process.pid;
const texts = JSON.parse(readFileSync(src + 'build/texts.json', 'utf8')), want = process.argv.slice(2).map(Number), two = n => String(n).padStart(2, '0');
// steps whose caption has two lines: a slightly smaller part of the picture
const LOW = ['6-1', '50-1', '67-5', '74-4', '81-3', '81-5', '82-3', '83-2', '83-5', '85-3', '85-5', '87-2'];
// steps whose best picture is earlier than the end: seconds before the end
const EARLY = { '84-5': 4, '86-1': 6.2, '86-2': 4.7 };
mkdirSync(out, { recursive: true }); mkdirSync(tmp);
const lesson = async x => {
  const file = readdirSync(vid).find(n => n.startsWith(two(x.id) + '-') && n.endsWith('.mp4')).slice(0, -4), { steps } = JSON.parse(readFileSync(`${src}build/audio/${x.id}.json`, 'utf8')), pics = [];
  for (const [i, [, end]] of steps.entries()) {
    const p = `${tmp}/${x.id}-${i}.png`, crop = LOW.includes(`${x.id}-${i + 1}`) ? '1266:935:17:0' : '1300:960:0:0';
    await run('ffmpeg', ['-v', 'error', '-threads', '1', '-ss', (end - (EARLY[`${x.id}-${i + 1}`] ?? .7)).toFixed(2), '-i', `${vid}${file}.mp4`, '-frames:v', '1', '-vf', `crop=${crop},scale=560:414:flags=lanczos`, '-y', p]); pics.push(p);
  }
  await run('convert', [...pics, '-append', '-quality', '82', `${out}${file}.webp`]);
};
const list = texts.filter(x => !want.length || want.includes(x.id));
await Promise.all([0, 1, 2].map(async k => { for (let i = k; i < list.length; i += 3) await lesson(list[i]); }));
rmSync(tmp, { recursive: true });
console.log(list.length + ' lessons');
