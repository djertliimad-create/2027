import a from './a.js';
import b from './b.js';
import c from './c.js';
import d from './d.js';
import e from './e.js';
export const LESSONS = [...a, ...b, ...c, ...d, ...e].sort((x, y) => x.id - y.id);
