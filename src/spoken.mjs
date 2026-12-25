// What the teacher says in every video, step by step, with its time in the video -> videos/app/spoken.js
// node src/spoken.mjs   needs src/build/texts.json and src/build/audio (texts.mjs, voice.py)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { strip } from './units.js';

const src = fileURLToPath(new URL('.', import.meta.url)), texts = JSON.parse(readFileSync(src + 'build/texts.json', 'utf8'));
// written as it is spoken in the script of the voice; lessons 81 and later have their own written form (show)
const letters = s => strip(s).replace(/(^|\s)جي(?=[\s.،]|$)/g, '$1J').replace(/(^|\s)بيتا(?=[\s.،]|$)/g, '$1β');
const rows = texts.map(x => {
  const { steps } = JSON.parse(readFileSync(`${src}build/audio/${x.id}.json`, 'utf8'));
  return `${x.id}: ${JSON.stringify([letters(x.hook), ...steps.map(([a, b], i) => [+(a + .1).toFixed(2), +(b - .15).toFixed(2), x.show?.[i] || letters(x.steps[i])])])}`;
});
writeFileSync(src + '../videos/app/spoken.js', `// Made by src/spoken.mjs. Lesson: [opening question, [start, end, sentence] for every step], times in seconds in the video\nwindow.SPOKEN = {\n${rows.join(',\n')}\n};\n`);
console.log(rows.length + ' lessons');
