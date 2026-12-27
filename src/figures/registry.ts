/** الرسوم المحمّلة حتى الآن. كل ملف رسوم يُحمّل مع الدرس أو التمرين الذي يستعمله */
import type { Fig } from './kit'
export const FIGS: Record<string, Fig> = {}
type Mod = Record<string, unknown>
const MODS = import.meta.glob('./{u,g,b}[0-9]*.tsx') as Record<string, () => Promise<Mod>>
/** من كل ملف نأخذ جداول الرسوم فقط: U2B و G6 و B26، لا القيم التي بُنيت منها */
export const add = (m: Mod) => { for (const [k, v] of Object.entries(m)) if (/^([UG]\dB?|B\d\d)$/.test(k)) Object.assign(FIGS, v) }
const load = async (ks: string[]) => { for (const m of await Promise.all(ks.map((k) => MODS[k]()))) add(m) }
/** u3 يجلب u3 و u3b، و g7 مكتوب في ملف g6 */
export const figsOf = (k: string) => { const f = k === 'g7' ? 'g6' : k; return load([`./${f}.tsx`, `./${f}b.tsx`].filter((x) => x in MODS)) }
export const restOfFigs = () => load(Object.keys(MODS))
