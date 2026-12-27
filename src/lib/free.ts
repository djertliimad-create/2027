/** المجاني كل يوم: حل تمرين واحد أو فكرة واحدة. الباقي للمشترك. الدروس والملخصات والمخابر لا قفل عليها */
import { useSyncExternalStore } from 'react'
import { SERVER, isSub, useAccount, account, type Acc } from './account'
import { PART, type Block } from './content'
import { day, get, set, useStore, type State } from './store'

export const PER_DAY = 1
/** ما فُتح مجانا في يوم d: المعرّفات، وعنوان آخرها */
export interface Free { d: string; k: string[]; t: string }
const todays = (s: Pick<State, 'free'>, now = day()) => (s.free?.d === now ? s.free : undefined)
export const opened = (s: Pick<State, 'free'>, k: string, now = day()) => !!todays(s, now)?.k.includes(k)
export const leftToday = (s: Pick<State, 'free'>, now = day()) => Math.max(0, PER_DAY - (todays(s, now)?.k.length ?? 0))
/** يستهلك مجاني اليوم. يعيد الحالة كما هي إذا استُهلك من قبل */
export const spend = (s: Pick<State, 'free'>, k: string, t: string, now = day()): Free | undefined => (opened(s, k, now) || !leftToday(s, now) ? s.free : { d: now, k: [...(todays(s, now)?.k ?? []), k], t: t.slice(0, 120) })
/** دون خادم لا يوجد دفع: صاحب التطبيق يعاين العرضين بزر في صفحة الاشتراك. ودون اتصال نعتمد آخر تاريخ أعطاه الخادم */
export const subscribed = (s: Pick<State, 'demo' | 'sub' | 'owner'>, a: Pick<Acc, 'state' | 'user'>, server = SERVER) => (!server ? !!s.demo : a.user ? isSub(a.user) : (a.state === 'wait' || a.state === 'offline') && !!s.owner && (s.sub ?? 0) > Date.now())
export const useSub = () => subscribed(useStore(), useAccount())
export const canOpen = (k: string) => subscribed(get(), account()) || opened(get(), k)
export const useOpen = (k: string) => { const s = useStore(), sub = useSub(); return sub || opened(s, k) }
/** الصفحة التي يوجد فيها الشيء */
export const placeOf = (k: string) => (k.startsWith('ex-') ? k : `unit-${k.split('-')[1]}/${k.startsWith('app-') ? 'apps' : 'ideas'}`)

// ---- نافذة القفل ----
export interface Want { k: string; t: string; then?(): void }
let want: Want | null = null
const subs = new Set<() => void>(), put = (w: Want | null) => { want = w; subs.forEach((f) => f()) }
export const useWant = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => want)
export const askOpen = (k: string, t: string, then?: () => void) => put({ k, t, then })
export const closeWant = () => put(null)
export const openFree = (w: Want) => { set((s) => ({ free: spend(s, w.k, w.t) })); if (opened(get(), w.k)) w.then?.(); put(null) }

// ---- الأفكار ----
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
/** التمارين الصعبة لها شرح مسموع */
export const explained = (e: { level: number }) => e.level === 3
export const appKey = (n: number, b: Block) => `app-${n}-${PART[n].apps.indexOf(b)}`
