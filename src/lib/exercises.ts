/** كل التمارين بحلولها دفعة واحدة، دون الرسوم: للبحث وللأستاذ. صفحة التمرين تحمّل ملفه فقط من load.ts */
import { SERVER } from './account'
import { parseExercises, split, type Exercise } from './blocks'
import { fillEx } from './load'
import { item, take } from './vault'

/** exercises.md ثم ملف كل وحدة، ثم مواضيع البكالوريا: ملف لكل دورة، من الأحدث إلى الأقدم */
const RAW = import.meta.glob(['../content/exercises.md', '../content/x[1-7].md', '../content/bac/b*.md'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const keys = Object.keys(RAW), own = keys.filter((k) => !k.includes('/bac/')).sort(), bac = keys.filter((k) => k.includes('/bac/')).sort().reverse(), text = [...own, ...bac].map((k) => RAW[k]).join('\n')
/** نسخة الخادم: النصوص التي وصلت بحلولها */
const full: string[] = []
if (SERVER) take((name, raw) => { if (name.startsWith('x/')) full.push(raw); else if (name.startsWith('one/ex-')) full.push(item(raw).x ?? '') })
/** نص التمرين كما كُتب: ليعدّل الأستاذ نسخة منه */
export function rawEx(id: string): { intro: string; qs: { q: string; a: string }[] } | undefined {
  const of = (t: string) => split(t, '@ex').find((x) => x.slice(0, x.indexOf('|')).trim() === id), c = full.map(of).find((x) => x) ?? of(text); if (!c) return
  const [first, ...qs] = c.split(/^@q /m), cut = (s: string) => [s.split('\n')[0], s.split('\n').slice(1).join('\n').trim()]
  return { intro: cut(first)[1], qs: qs.map((x) => { const [h, a] = cut(x); return { q: h.slice(h.indexOf('|') + 1).trim(), a: a.startsWith('@r ') ? '' : a } }) }
}
export const EXERCISES: Exercise[] = parseExercises(text)
fillEx(new Map(EXERCISES.map((e) => [e.id, e])))
