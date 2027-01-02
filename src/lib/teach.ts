/** «الأستاذ يشرح»: يحوّل حل التمرين أو الفكرة مع ملاحظات الأستاذ إلى أسطر تظهر على السبورة واحدا بعد واحد، ولكل سطر ما ينطق به */
import t1 from '../content/teach/t1.md?raw'
import t2 from '../content/teach/t2.md?raw'
import t3 from '../content/teach/t3.md?raw'
import t4 from '../content/teach/t4.md?raw'
import t5 from '../content/teach/t5.md?raw'
import t6 from '../content/teach/t6.md?raw'
import t7 from '../content/teach/t7.md?raw'
import tb from '../content/teach/tb.md?raw'
import { parseBlocks, type Block, type Exercise } from './blocks'
import { SERVER } from './account'
import type { Idea } from './ideas'
import { speech, say } from './speak'
import { item, take } from './vault'

export const RAW = [t1, t2, t3, t4, t5, t6, t7, tb]
/** ملاحظات الأستاذ على تمرين: الفكرة، ومفتاح كل سؤال، والفخ، والخلاصة */
export interface Notes { open: string; keys: string[]; traps: string[]; keep: string }
const pick = (ls: string[], p: string) => ls.flatMap((l) => (l.startsWith(p) ? [l.slice(p.length)] : [])), body = (ls: string[]) => ls.filter((l) => !l.startsWith('= '))
export const NOTES: Record<string, Notes> = {}
/** شرح الفكرة: مفتاحه «وحدة.رقم» */
export const TALKS: Record<string, { bs: Block[]; keep: string }> = {}
export const PROOFS: Record<string, string> = {}
function add(raw: string) {
  for (const c of raw.split(/^@/m).slice(1)) {
    const [h, ...more] = c.trim().split('\n'), k = h[0], id = h.slice(2).trim(), ls = more.map((l) => l.trim()).filter(Boolean)
    if (k === 't') NOTES[id] = { open: ls.filter((l) => !/^[-!=] /.test(l)).join(' '), keys: pick(ls, '- '), traps: pick(ls, '! '), keep: pick(ls, '= ').join(' ') }
    else if (k === 'i') TALKS[id] = { bs: parseBlocks(body(ls)), keep: pick(ls, '= ').join(' ') }
    else if (k === 'd') PROOFS[id] = ls.join(' ')
  }
}
RAW.forEach(add)
// نسخة الخادم: المعرّفات فقط في الملفات، والشرح يصل بعد فتح القفل
if (SERVER) take((name, raw) => { if (name.startsWith('t/')) add(raw); else if (name.startsWith('one/')) add(item(raw).t ?? '') })

/** say: ما يقوله الأستاذ. title: السطر عنوان السؤال */
export interface Line { k: 'title' | 'open' | 'key' | 'board' | 'trap' | 'keep'; bs: Block[]; say: string }
export interface Scene { t: string; lines: Line[] }
const p = (s: string): Block[] => [{ t: 'p', s }], dot = (s: string) => (/[.؟!:]\s*$/.test(s) ? s : s + '.')
/** ما يقال أمام كتلة مكتوبة */
export function read(b: Block): string {
  switch (b.t) {
    case 'math': return dot(say(b.s)) + (b.note ? ' ' + dot(speech(b.note)) : '')
    case 'ul': case 'ol': return b.items.map((x) => dot(speech(x))).join(' ')
    case 'warn': return 'انتبه. ' + dot(speech(b.s))
    case 'table': return `نملأ الجدول معا. ${b.head[0] ? dot(b.head.map(speech).filter((x) => x.trim()).join('، ')) : ''}`.trim()
    case 'figs': return b.figs.map((f) => `انظر إلى الرسم. ${dot(speech(f.cap))}`).join(' ')
    case 'legend': return 'دلالة الرموز ووحداتها مكتوبة أمامك.'
    case 'laws': return b.laws.map((l) => dot(speech(l.s))).join(' ')
    case 'demo': case 'app': return dot(speech(b.s))
    default: return dot(speech(b.s))
  }
}
const board = (bs: Block[]): Line[] => bs.flatMap((b): Line[] => (b.t === 'demo' ? [{ k: 'board', bs: [{ t: 'h', s: b.s }], say: dot(speech(b.s)) }, ...board(b.blocks)] : [{ k: b.t === 'warn' ? 'trap' : 'board', bs: [b], say: read(b) }]))
const keep = (s: string): Line => ({ k: 'keep', bs: p(s), say: 'احفظ هذا. ' + dot(speech(s)) })
export function exScenes(e: Exercise, n: Notes): Scene[] {
  return [{ t: 'الفكرة', lines: [{ k: 'open', bs: p(n.open), say: dot(speech(n.open)) }] },
    ...e.steps.map((q, i): Scene => ({ t: `س${i + 1}`, lines: [{ k: 'title', bs: p(q.q), say: `السؤال ${i + 1}. ${dot(speech(q.q))}` }, { k: 'key', bs: p(n.keys[i]), say: dot(speech(n.keys[i])) }, ...board(q.a)] })),
    { t: 'الخلاصة', lines: [...n.traps.map((s): Line => ({ k: 'trap', bs: [{ t: 'warn', s }], say: 'انتبه. ' + dot(speech(s)) })), keep(n.keep)] }]
}
export const ideaScenes = (x: Idea, t: { bs: Block[]; keep: string }): Scene[] => [{ t: 'الفكرة', lines: [{ k: 'title', bs: x.bs, say: read(x.bs[0]) }] }, { t: 'الشرح', lines: board(t.bs) }, { t: 'الخلاصة', lines: [keep(t.keep)] }]
export const proofScenes = (x: Idea, s: string): Scene[] => [{ t: 'المفتاح', lines: [{ k: 'title', bs: p(x.t), say: dot(speech(x.t)) }, { k: 'key', bs: p(s), say: dot(speech(s)) }] }, { t: 'البرهان', lines: x.bs.flatMap((b) => (b.t === 'demo' ? board(b.blocks) : board([b]))) }]
