/** المجاني كل يوم: حل تمرين واحد أو فكرة واحدة. الباقي للمشترك. الدروس والملخصات والمخابر لا قفل عليها */
import { useSyncExternalStore } from 'react'
import { SERVER, isSub, useAccount, account, type Acc } from './account'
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
export const placeOf = (k: string) => (k.startsWith('ex-') ? k : k.includes('-live-') ? `live/${k.split('-live-')[1]}` : `unit-${k.split('-')[1]}/${k.startsWith('app-') ? 'apps' : 'ideas'}`)

// ---- نافذة القفل ----
export interface Want { k: string; t: string; then?(): void }
let want: Want | null = null
const subs = new Set<() => void>(), put = (w: Want | null) => { want = w; subs.forEach((f) => f()) }
export const useWant = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => want)
export const askOpen = (k: string, t: string, then?: () => void) => put({ k, t, then })
export const closeWant = () => put(null)
export const openFree = (w: Want) => { set((s) => ({ free: spend(s, w.k, w.t) })); if (opened(get(), w.k)) w.then?.(); put(null) }
/** التمارين الصعبة لها شرح مسموع */
export const explained = (e: { level: number }) => e.level === 3
