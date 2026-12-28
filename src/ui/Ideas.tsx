/** الأفكار والتطبيقات المحلولة في صفحة الوحدة، كل واحدة بقفلها */
import { Component, Fragment, Suspense, lazy, useState, type ReactNode } from 'react'
import type { Block } from '../lib/blocks'
import { exercise } from '../lib/catalog'
import { plural } from '../lib/coach'
import { askOpen, opened, useOpen } from '../lib/free'
import { appKey, ideaRows, teachHref, type Idea } from '../lib/ideas'
import { placeIn, sideOf } from '../lib/papers'
import { useStore } from '../lib/store'
import { liveFor, liveIdea, livesOf } from '../live'
import { App, Blocks, Icon, Rich } from './bits'
import { LockBtn } from './Gate'

const Live = lazy(() => import('../live/LiveSheet').then((m) => ({ default: m.LiveApp })))
/** بلا إنترنت، أو إذا لم تُحمّل الورقة الحية: يبقى التطبيق المكتوب */
class Else extends Component<{ children: ReactNode; to: ReactNode }, { bad?: boolean }> {
  state: { bad?: boolean } = {}
  static getDerivedStateFromError() { return { bad: true } }
  render() { return this.state.bad ? this.props.to : this.props.children }
}
/** تطبيق محلول: أعداده تتغير إن كانت له ورقة حية، ونصه مفتوح دائما */
function AppRow({ n, b, first }: { n: number; b: Block & { t: 'app' }; first?: boolean }) {
  const m = liveFor(n, parseInt(b.s)), old = <Still n={n} b={b} />
  return m ? <Else to={old}><Suspense fallback={old}><Live m={m} title={b.s} first={first} /></Suspense></Else> : old
}
function Still({ n, b }: { n: number; b: Block & { t: 'app' } }) {
  const k = appKey(n, b), s = useStore(), open = useOpen(k)
  return open ? <App b={b} open={opened(s, k)} /> : <App b={b} lock={<LockBtn k={k} t={b.s} label="أظهر الحل" />} />
}
export const AppBlocks = ({ n, bs }: { n: number; bs: Block[] }) => <>{bs.map((b, i) => (b.t === 'app' ? <AppRow key={i} n={n} b={b} first={parseInt(b.s) === 1} /> : <Blocks key={i} bs={[b]} />))}</>
/** رابط شرح الأستاذ لهذه الفكرة أو هذا البرهان */
const Hear = ({ k, block }: { k: string; block?: boolean }) => { const to = teachHref(k); return to ? <a className={`lkin hear${block ? ' solo' : ''}`} href={`#${to}`}><Icon n="play" s={13} /> الأستاذ يشرح</a> : null }
/** أين جاءت الفكرة في البكالوريا: العدد، ثم أحدث التمارين، وشعبة التلميذ أولا. مقروء للجميع */
export function Came({ ids }: { ids: string[] }) {
  const mine = sideOf(useStore().stream), [all, setAll] = useState(false), own = (id: string) => placeIn(id)!.p.st === mine, sorted = [...ids.filter(own), ...ids.filter((id) => !own(id))], xs = all ? sorted : sorted.slice(0, 4)
  return <span className="came"><b>جاءت في {plural(ids.length, 'تمرين', 'تمرينين', 'تمارين')} من البكالوريا</b>{xs.map((id) => { const w = placeIn(id)!; return <a key={id} href={`#ex-${id}`} title={exercise(id)?.title}>{w.p.y} {w.p.st === 'SE' ? 'ع ت' : 'ت ر'} م{w.k + 1}</a> })}{!all && ids.length > xs.length && <button className="np" dir="ltr" onClick={() => setAll(true)} aria-label={`أظهر ${ids.length - xs.length} أخرى`}>+{ids.length - xs.length}</button>}</span>
}
/** أدوات الوحدة: أوراق حية خاصة بها، ورابط كل أوراقها */
export const UnitTools = ({ n, t }: { n: number; t: string }) => <nav className="lvtools np" aria-label="أدوات الوحدة"><h3>{t}</h3>{livesOf(n).filter((m) => m.tool).map((m) => <a key={m.id} href={`#live/${m.id}`}><b>{m.t}</b><small>{m.tool}</small></a>)}<a className="all" href={`#live/u${n}`}><b>كل أوراق الوحدة</b><small>{plural(livesOf(n).length, 'ورقة', 'ورقتان', 'أوراق')} تغيّر أعدادها</small></a></nav>
function ListIdea({ x, m }: { x: Idea; m?: ReturnType<typeof liveIdea> }) { const open = useOpen(x.k); return <li><Rich s={open ? (x.bs[0] as { s: string }).s : x.t} />{!open && <> <button className="lkin lk" onClick={() => askOpen(x.k, x.t)}><Icon n="lock" s={15} /> افتح الفكرة</button></>}{open && <> <Hear k={x.k} /></>}{m && <> <a className="lkin hear np" href={`#live/${m.id}`} title={m.t}><Icon n="sliders" s={13} /> جرّبها</a></>}{x.refs && <Came ids={x.refs} />}</li> }
function BlockIdea({ x }: { x: Idea }) { const open = useOpen(x.k); return open ? <><Blocks bs={x.bs} /><Hear k={x.k} block /></> : <div className="lockrow"><Icon n="lock" s={18} /><b><Rich s={x.t} /></b><LockBtn k={x.k} t={x.t} label="افتح" /></div> }
/** أهم الأفكار: العناوين مقروءة للجميع، والشرح والبراهين بالقفل */
export const IdeaBlocks = ({ n, bs }: { n: number; bs: Block[] }) => <>{ideaRows(n, bs).map((r, i) => <Fragment key={i}>{'list' in r ? <>{r.list[0].refs && <p className="key">تحت كل فكرة أحدث التمارين الرسمية التي جاءت فيها. «ع ت» علوم تجريبية، و«ت ر» رياضيات وتقني رياضي، و«م1» الموضوع الأول.</p>}<ol start={r.from}>{r.list.map((x, j) => <ListIdea key={x.k} x={x} m={liveIdea(n, (r.from ?? 1) + j)} />)}</ol></> : 'k' in r ? <BlockIdea x={r} /> : <Blocks bs={[r.h]} />}</Fragment>)}</>
