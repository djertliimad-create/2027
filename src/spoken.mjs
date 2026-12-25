// What the teacher says in every video, step by step, with its time in the video -> videos/app/spoken.js
// node src/spoken.mjs   needs src/build/texts.json and src/build/audio (texts.mjs, voice.py); src/build/voice when the voice was mixed again (mix.py)
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { strip } from './units.js';

const src = fileURLToPath(new URL('.', import.meta.url)), texts = JSON.parse(readFileSync(src + 'build/texts.json', 'utf8'));
// written as it is spoken in the script of the voice; lessons 81 and later have their own written form (show)
const letters = s => strip(s).replace(/(^|\s)جي(?=[\s.،]|$)/g, '$1J').replace(/(^|\s)بيتا(?=[\s.،]|$)/g, '$1β');
const rows = texts.map(x => {
  const v = `${src}build/voice/${x.id}.json`, o = JSON.parse(readFileSync(existsSync(v) ? v : `${src}build/audio/${x.id}.json`, 'utf8')), said = o.said || o.steps;
  // a little silence before and after, so that no word is cut, and never the beginning of the next sentence
  const time = i => [+(said[i][0] - .05).toFixed(2), +Math.min(said[i][1] + .12, (said[i + 1]?.[0] ?? 1e9) - .1).toFixed(2)];
  return `${x.id}: ${JSON.stringify([letters(x.hook), ...o.steps.map((_, i) => [...time(i), x.show?.[i] || letters(x.steps[i])])])}`;
});
writeFileSync(src + '../videos/app/spoken.js', `// Made by src/spoken.mjs. Lesson: [opening question, [start, end, sentence] for every step], times in seconds in the video\nwindow.SPOKEN = {\n${rows.join(',\n')}\n};\n`);
console.log(rows.length + ' lessons');
