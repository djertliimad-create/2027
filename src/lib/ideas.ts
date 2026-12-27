/** الأفكار والبراهين مفككة إلى بطاقات، لكل بطاقة قفلها. تحتاج أقسام الوحدة محمّلة: loadUnit أو loadParts */
import type { Block } from './blocks'
import { PART } from './parts'

/** قفل واحد: فكرة من القائمة، أو برهان، أو قائمة خطوات كاملة، أو قائمة أخطاء القسم */
export interface Idea { k: string; t: string; bs: Block[]; /** تمارين البكالوريا الرسمية التي جاءت فيها، الأحدث أولا */ refs?: string[] }
/** عنوان الفكرة: ما قبل الشرح، أي إلى نهاية أول عبارة بالخط الغليظ */
export const teaser = (x: string) => x.match(/^.*?\*\*[^*]+\*\*/)?.[0] ?? ''
export type Row = Idea | { h: Block } | { list: Idea[]; from?: number }
export function ideaRows(n: number, bs: Block[]): Row[] {
  const all = PART[n].ideas, out: Row[] = [], id = (b: Block, j?: number) => `idea-${n}-${all.indexOf(b)}${j === undefined ? '' : `-${j}`}`
  bs.forEach((b, i) => {
    if (b.t === 'ol' && b.items.every(teaser)) out.push({ list: b.items.map((x, j) => ({ k: id(b, j), t: teaser(x), bs: [{ t: 'p', s: x }], refs: b.refs?.[j] })), from: b.from })
    else if (b.t === 'ol') out.push({ k: id(b), t: `${b.items.length} خطوات مرتبة`, bs: [b] })
    else if (b.t === 'demo') out.push({ k: id(b), t: b.s, bs: [b] })
    else if (b.t === 'warn') { if (bs[i - 1]?.t === 'warn') return; let j = i; while (bs[j]?.t === 'warn') j++; out.push({ k: id(b), t: `أخطاء شائعة (${j - i})`, bs: bs.slice(i, j) }) }
    else out.push({ h: b })
  })
  return out
}
export const ideasOf = (n: number) => ideaRows(n, PART[n].ideas).flatMap((r) => ('list' in r ? r.list : 'k' in r ? [r] : []))
/** ما يشرحه الأستاذ على السبورة: الأفكار المرقمة ثم البراهين، بمفاتيح قفلها */
const taught: Record<number, { ideas: Idea[]; proofs: Idea[] }> = {}
export const taughtOf = (n: number) => (taught[n] ??= (() => { const rs = ideaRows(n, PART[n].ideas); return { ideas: rs.flatMap((r) => ('list' in r ? r.list : [])), proofs: rs.flatMap((r) => ('k' in r && r.bs[0].t === 'demo' ? [r] : [])) } })())
/** رابط شرح الفكرة أو البرهان، إن وُجد */
export function teachHref(k: string) { const n = +k.split('-')[1], t = taughtOf(n), i = t.ideas.findIndex((x) => x.k === k), j = t.proofs.findIndex((x) => x.k === k); return i >= 0 ? `teach/idea/${n}/${i + 1}` : j >= 0 ? `teach/proof/${n}/${j + 1}` : undefined }
/** الأفكار المتكررة الموجودة في تمرين رسمي */
export const ideasIn = (id: string, n: number) => taughtOf(n).ideas.filter((x) => x.refs?.includes(id))
export const appKey = (n: number, b: Block) => `app-${n}-${PART[n].apps.indexOf(b)}`
