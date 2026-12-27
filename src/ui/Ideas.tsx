/** الأفكار والتطبيقات المحلولة في صفحة الوحدة، كل واحدة بقفلها */
import { Fragment, useState } from 'react'
import type { Block } from '../lib/blocks'
import { exercise } from '../lib/catalog'
import { plural } from '../lib/coach'
import { askOpen, opened, useOpen } from '../lib/free'
import { appKey, ideaRows, teachHref, type Idea } from '../lib/ideas'
import { placeIn, sideOf } from '../lib/papers'
import { useStore } from '../lib/store'
import { App, Blocks, Icon, Rich } from './bits'
import { LockBtn } from './Gate'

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
  return <span className="came"><b>جاءت في {plural(ids.length, 'تمرين', 'تمرينين', 'تمارين')} من البكالوريا</b>{xs.map((id) => { const w = placeIn(id)!; return <a key={id} href={`#ex-${id}`} title={exercise(id)?.title}>{w.p.y} {w.p.st === 'SE' ? 'ع ت' : 'ت ر'} م{w.k + 1}</a> })}{!all && ids.length > xs.length && <button className="np" dir="ltr" onClick={() => setAll(true)} aria-label={`أظهر ${ids.length - xs.length} أخرى`}>+{ids.length - xs.length}</button>}</span>
}
function ListIdea({ x }: { x: Idea }) { const open = useOpen(x.k); return <li><Rich s={open ? (x.bs[0] as { s: string }).s : x.t} />{!open && <> <button className="lkin lk" onClick={() => askOpen(x.k, x.t)}><Icon n="lock" s={15} /> افتح الفكرة</button></>}{open && <> <Hear k={x.k} /></>}{x.refs && <Came ids={x.refs} />}</li> }
function BlockIdea({ x }: { x: Idea }) { const open = useOpen(x.k); return open ? <><Blocks bs={x.bs} /><Hear k={x.k} block /></> : <div className="lockrow"><Icon n="lock" s={18} /><b><Rich s={x.t} /></b><LockBtn k={x.k} t={x.t} label="افتح" /></div> }
/** أهم الأفكار: العناوين مقروءة للجميع، والشرح والبراهين بالقفل */
export const IdeaBlocks = ({ n, bs }: { n: number; bs: Block[] }) => <>{ideaRows(n, bs).map((r, i) => <Fragment key={i}>{'list' in r ? <>{r.list[0].refs && <p className="key">تحت كل فكرة أحدث التمارين الرسمية التي جاءت فيها. «ع ت» علوم تجريبية، و«ت ر» رياضيات وتقني رياضي، و«م1» الموضوع الأول.</p>}<ol start={r.from}>{r.list.map((x) => <ListIdea key={x.k} x={x} />)}</ol></> : 'k' in r ? <BlockIdea x={r} /> : <Blocks bs={[r.h]} />}</Fragment>)}</>
