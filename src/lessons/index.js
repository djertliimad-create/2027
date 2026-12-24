import a from './a.js';
import b from './b.js';
import c from './c.js';
import d from './d.js';
import e from './e.js';
import f from './f.js';
import g from './g.js';
export const LESSONS = [...a, ...b, ...c, ...d, ...e, ...f, ...g].sort((x, y) => x.id - y.id);
