/** القفل: ما يراه غير المشترك مكان الحل أو الفكرة، ونافذة «مجانيك اليوم» */
import { Fragment, useEffect, useRef, useState } from 'react'
import { EXERCISES, type Block } from '../lib/content'
import { useAccount } from '../lib/account'
import { plural } from '../lib/coach'
import { appKey, askOpen, closeWant, ideaRows, leftToday, openFree, opened, placeOf, teachHref, useOpen, useSub, useWant, type Idea } from '../lib/free'
import { placeIn, sideOf } from '../lib/papers'
import { useStore } from '../lib/store'
import { App, Blocks, Icon, Rich } from './bits'

export const LockBtn = ({ k, t, label, then }: { k: string; t: string; label: string; then?: () => void }) => <button className="btn ghost sm lk" onClick={() => askOpen(k, t, then)}><Icon n="lock" s={17} /> {label}</button>
/** مكان الحلول كلها: بعد التمرين بالوقت، وفي الموضوع التجريبي، وفي ورقة الأستاذ */
export const LockCard = ({ k, t, children, label = 'افتح الحل' }: { k: string; t: string; children: React.ReactNode; label?: string }) => <div className="lockcard"><Icon n="lock" s={22} /><p>{children}</p><LockBtn k={k} t={t} label={label} /></div>

/** شريط واحد: هل بقي مجاني اليوم؟ يختفي عند المشترك، إلا إذا اقترب آخر يوم له */
export function FreeBar() {
  const s = useStore(), sub = useSub(), { user } = useAccount(), now = s.free, left = leftToday(s), days = user && sub ? Math.ceil((user.until - Date.now()) / 864e5) : 99
  if (sub) return days > 3 ? null : <p className="freebar np noprint"><Icon n="gift" s={20} /><span>ينتهي اشتراكك {days <= 1 ? 'خلال 24 ساعة' : `بعد ${plural(days, 'يوم', 'يومين', 'أيام')}`}.</span><a href="#subscribe">جدّد الاشتراك</a></p>
  return <p className="freebar np noprint"><Icon n="gift" s={20} /><span>{left ? <><b>مجانيك اليوم متاح:</b> افتح حل تمرين واحد أو فكرة واحدة.</> : <>فتحت اليوم مجانا: <a href={`#${placeOf(now!.k.at(-1)!)}`}><Rich s={now!.t} /></a>. المجاني القادم غدا.</>}</span><a className="more" href="#subscribe">اشترك لفتح الكل</a></p>
}
/** تطبيق محلول: نصه مفتوح دائما */
function AppRow({ n, b }: { n: number; b: Block & { t: 'app' } }) {
  const k = appKey(n, b), s = useStore(), open = useOpen(k)
  return open ? <App b={b} open={opened(s, k)} /> : <App b={b} lock={<LockBtn k={k} t={b.s} label="أظهر الحل" />} />
}
export const AppBlocks = ({ n, bs }: { n: number; bs: Block[] }) => <>{bs.map((b, i) => (b.t === 'app' ? <AppRow key={i} n={n} b={b} /> : <Blocks key={i} bs={[b]} />))}</>
/** رابط شرح الأستاذ لهذه الفكرة أو هذا البرهان */
const Hear = ({ k, block }: { k: string; block?: boolean }) => { const to = teachHref(k); return to ? <a className={`lkin hear${block ? ' solo' : ''}`} href={`#${to}`}><Icon n="play" s={13} /> الأستاذ يشرح</a> : null }
/** أين جاءت الفكرة في البكالوريا: العدد، ثم أحدث التمارين، وشعبة التلميذ أولا. مقروء للجميع */
export function Came({ ids }: { ids: string[] }) {
  const mine = sideOf(useStore().stream), [all, setAll] = useState(false), own = (id: string) => placeIn(id)!.p.st === mine, sorted = [...ids.filter(own), ...ids.filter((id) => !own(id))], xs = all ? sorted : sorted.slice(0, 4)
  return <span className="came"><b>جاءت في {plural(ids.length, 'تمرين', 'تمرينين', 'تمارين')} من البكالوريا</b>{xs.map((id) => { const w = placeIn(id)!; return <a key={id} href={`#ex-${id}`} title={EXERCISES.find((e) => e.id === id)?.title.replace(/\$/g, '')}>{w.p.y} {w.p.st === 'SE' ? 'ع ت' : 'ت ر'} م{w.k + 1}</a> })}{!all && ids.length > xs.length && <button className="np" dir="ltr" onClick={() => setAll(true)} aria-label={`أظهر ${ids.length - xs.length} أخرى`}>+{ids.length - xs.length}</button>}</span>
}
function ListIdea({ x }: { x: Idea }) { const open = useOpen(x.k); return <li><Rich s={open ? (x.bs[0] as { s: string }).s : x.t} />{!open && <> <button className="lkin lk" onClick={() => askOpen(x.k, x.t)}><Icon n="lock" s={15} /> افتح الفكرة</button></>}{open && <> <Hear k={x.k} /></>}{x.refs && <Came ids={x.refs} />}</li> }
function BlockIdea({ x }: { x: Idea }) { const open = useOpen(x.k); return open ? <><Blocks bs={x.bs} /><Hear k={x.k} block /></> : <div className="lockrow"><Icon n="lock" s={18} /><b><Rich s={x.t} /></b><LockBtn k={x.k} t={x.t} label="افتح" /></div> }
/** أهم الأفكار: العناوين مقروءة للجميع، والشرح والبراهين بالقفل */
export const IdeaBlocks = ({ n, bs }: { n: number; bs: Block[] }) => <>{ideaRows(n, bs).map((r, i) => <Fragment key={i}>{'list' in r ? <>{r.list[0].refs && <p className="key">تحت كل فكرة أحدث التمارين الرسمية التي جاءت فيها. «ع ت» علوم تجريبية، و«ت ر» رياضيات وتقني رياضي، و«م1» الموضوع الأول.</p>}<ol start={r.from}>{r.list.map((x) => <ListIdea key={x.k} x={x} />)}</ol></> : 'k' in r ? <BlockIdea x={r} /> : <Blocks bs={[r.h]} />}</Fragment>)}</>

export function Paywall() {
  const w = useWant(); return w ? <Sheet key={w.k} w={w} /> : null
}
function Sheet({ w }: { w: NonNullable<ReturnType<typeof useWant>> }) {
  const s = useStore(), ref = useRef<HTMLDialogElement>(null), left = leftToday(s), idea = w.k.startsWith('idea-'), was = s.free
  useEffect(() => { ref.current!.showModal(); const out = () => closeWant(); addEventListener('hashchange', out); return () => removeEventListener('hashchange', out) }, [])
  return <dialog ref={ref} className="paywall" aria-labelledby="pw-t" onClose={closeWant} onClick={(e) => e.target === ref.current && closeWant()}><div>
    <span className="seal"><Icon n={left ? 'gift' : 'lock'} s={28} /></span>
    {left ? <><h2 id="pw-t">{idea ? 'أهذه فكرتك المجانية اليوم؟' : 'أهذا حلك المجاني اليوم؟'}</h2><p className="what"><Rich s={w.t} /></p><p>لك كل يوم حل تمرين واحد أو فكرة واحدة مجانا. ما تفتحه الآن يبقى مفتوحا حتى منتصف الليل.</p>
      <button className="btn" autoFocus onClick={() => openFree(w)}>افتح مجانا</button><a className="btn ghost" href="#subscribe" onClick={closeWant}>اشترك لفتح الكل</a></>
      : <><h2 id="pw-t">استعملت مجانيك اليوم</h2><p>فتحت اليوم: <a href={`#${placeOf(was!.k.at(-1)!)}`} onClick={closeWant}><Rich s={was!.t} /></a>، ويبقى مفتوحا حتى منتصف الليل. غدا تفتح حلا أو فكرة أخرى.</p>
        <a className="btn" href="#subscribe" onClick={closeWant}>اشترك لفتح الكل</a></>}
    <button className="lnk" onClick={closeWant}>لا، ارجع</button></div></dialog>
}
