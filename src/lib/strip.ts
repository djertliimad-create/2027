/** ما يُنشر وما يبقى في الخادم. نسخة الخادم لا تضع في ملفاتها العامة إلا العناوين والمعطيات والأسئلة، والحلول والأفكار تُطلب من /api/vault */
import { parseExercises, parseParts, type Block, type Parts } from './blocks.ts'
import { taughtIn, teaser } from './ideas.ts'
import { targets } from './result.ts'

/** ما يفتحه غير المشترك مجانا كل يوم */
export const PER_DAY = 1
/** النصوص الكاملة في الخادم: x/x1 و x/bac/b26 تمارين، p/3 أقسام وحدة، t/t1 شرح الأستاذ */
export type Packs = Record<string, string>
/** جزء من قسم: رقم الكتلة، ثم الكتلة كاملة، أو نص عنصر واحد من قائمتها */
export type Patch = [i: number, v: Block] | [i: number, v: string, j: number]
/** ما يُرسل لمن فتح شيئا واحدا مجانا */
export interface Item { x?: string; t?: string; ideas?: Patch[]; apps?: Patch[] }

/** تمارين دون حلولها. السؤال العددي يبقى معه رمز جوابه ووحدته دون قيمته، ليكتب التلميذ جوابه ويصححه الخادم */
export const openEx = (raw: string) => raw.split(/^(?=@ex )/m).map((c) => {
  if (!c.startsWith('@ex ')) return c
  const e = parseExercises(c)[0], [head, ...qs] = c.split(/^@q /m)
  return head + qs.map((q, i) => { const ask = targets(e, i).map(({ v: _, ...t }) => t); return `@q ${q.split('\n')[0]}\n${ask.length ? `@r ${JSON.stringify(ask)}\n` : ''}` }).join('')
}).join('')
const bare = (b: Block): Block => {
  switch (b.t) {
    case 'h': return b
    case 'ol': return { ...b, items: b.items.every(teaser) ? b.items.map(teaser) : b.items.map(() => '') }
    case 'demo': return { ...b, blocks: [] }
    case 'warn': return { ...b, s: '' }
    default: throw new Error(`كتلة بلا قفل في الأفكار: ${b.t}`)
  }
}
/** أقسام الوحدة: من الأفكار عناوينها، ومن التطبيقات نصها دون حلها. الكتل بعددها وترتيبها، فأرقام الأقفال لا تتغير */
export const openParts = (raw: string) => { const p = parseParts(raw); return JSON.stringify({ ...p, ideas: p.ideas.map(bare), apps: p.apps.map((b) => (b.t === 'app' ? { ...b, sol: [] } : b)) } satisfies Parts) }
/** شرح الأستاذ: المعرّفات فقط */
export const openTeach = (raw: string) => raw.split('\n').filter((l) => l.startsWith('@')).join('\n') + '\n'

const find = (ps: Packs, dir: string, tag: string, id: string) => {
  for (const [k, raw] of Object.entries(ps)) {
    if (!k.startsWith(dir)) continue
    const m = new RegExp(`^${tag} ${id.replace(/\./g, '\\.')}[ \\t]*(?:\\||$)`, 'm').exec(raw); if (!m) continue
    const rest = raw.slice(m.index), end = rest.slice(1).search(/^@(?:ex|[tid]) /m); return end < 0 ? rest : rest.slice(0, end + 1)
  }
}
/** ما وراء قفل واحد، أو null إذا لم يوجد */
export function itemOf(ps: Packs, k: string): Item | null {
  if (/^ex-[a-z0-9-]{1,60}$/.test(k)) { const x = find(ps, 'x/', '@ex', k.slice(3)); return x === undefined ? null : { x, t: find(ps, 't/', '@t', k.slice(3)) } }
  const m = /^(idea|app)-([1-7])-(\d{1,3})(?:-(\d{1,3}))?$/.exec(k), raw = m && ps[`p/${m[2]}`]; if (!raw) return null
  const p = parseParts(raw), n = +m[2], i = +m[3]
  if (m[1] === 'app') { const b = p.apps[i]; return b?.t === 'app' && !m[4] ? { apps: [[i, b]] } : null }
  const { all, ideas, proofs } = taughtIn(n, p.ideas), x = all.find((y) => y.k === k); if (!x) return null
  const j = ideas.indexOf(x), d = proofs.indexOf(x), b = p.ideas[i]
  return { ideas: m[4] && b.t === 'ol' ? [[i, b.items[+m[4]], +m[4]]] : x.bs.map((y): Patch => [p.ideas.indexOf(y), y]), t: j >= 0 ? find(ps, 't/', '@i', `${n}.${j + 1}`) : d >= 0 ? find(ps, 't/', '@d', `${n}.${d + 1}`) : undefined }
}
/** يعيد المحذوف إلى مكانه، في الكتل نفسها: من يعرضها يراها كاملة */
export const mend = (bs: Block[], ps: Patch[]) => ps.forEach(([i, v, j]) => { const b = bs[i]; if (!b) return; if (typeof v !== 'string') Object.assign(b, v); else if (b.t === 'ol' && j !== undefined) b.items[j] = v })
