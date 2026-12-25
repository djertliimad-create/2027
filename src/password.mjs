// The teacher's password. Only its fingerprint is written to ../videos/app/key.js, never the password itself.
// node password.mjs                      -> makes a new password of 12 digits and shows it once
// echo "my password" | node password.mjs -> uses this one (at least 8 letters or digits; spaces and dashes do not count)
import { createHash, pbkdf2Sync, randomBytes, randomInt } from 'crypto'; import fs from 'fs';

const given = process.stdin.isTTY ? '' : fs.readFileSync(0, 'utf8').trim();
const fresh = () => Array.from({ length: 3 }, () => String(randomInt(10000)).padStart(4, '0')).join('-');
const word = given || fresh();
// same clean-up as in app.js: Arabic digits, capitals, spaces and dashes make no difference
const clean = s => s.normalize('NFKC').replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[\s\-–_]/g, '').toLowerCase();
if (clean(word).length < 8) { console.error('Too short: use at least 8 letters or digits.'); process.exit(1); }
const salt = randomBytes(16).toString('hex'), rounds = 600000;
const token = pbkdf2Sync(clean(word), salt, rounds, 32, 'sha256').toString('hex'), hash = createHash('sha256').update(token).digest('hex');
fs.writeFileSync(new URL('../videos/app/key.js', import.meta.url), `// fingerprint of the teacher's password, written by src/password.mjs\nwindow.KEY = { salt: '${salt}', rounds: ${rounds}, hash: '${hash}' };\n`);
console.log(given ? 'Password changed.' : word);
