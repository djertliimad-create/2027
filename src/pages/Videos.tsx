import { useMemo, useState } from 'react'
import { UNITS, unit } from '../content/units'
import { LESSONS, core } from '../lib/catalog'
import { set, useStore } from '../lib/store'
import { VIDEOS, VKINDS, plain, type Video } from '../lib/videos'
import { Icon, Txt } from '../ui/bits'
import { Docs } from '../ui/docs'
import { ProfsStrip } from '../ui/ProfsStrip'
import { StreamPick } from './Home'

const STEP = 20
const url = (v: Video) => `https://www.youtube.com/${v.list ? 'playlist?list=' : 'watch?v='}${v.id}`
const find = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q + ' 3 ثانوي بكالوريا الجزائر')}`
export const Row = ({ v }: { v: Video }) => {
  const s = useStore(), seen = s.vids[v.id]
  return <a className="row vid" href={url(v)} target="_blank" rel="noopener" onClick={() => set((o) => ({ vids: { ...o.vids, [v.id]: 1 } }))}><i className="play" style={{ background: v.unit ? unit(v.unit).color : 'var(--s1)' }}><Icon n={seen ? 'check' : v.list ? 'list' : 'play'} s={18} /></i><span><b><Txt s={v.title} /></b><small><bdi>{v.by}</bdi>{v.len && <> · {v.list ? `${v.len} فيديو` : <bdi dir="ltr">{v.len}</bdi>}</>}{v.other && ' · منهاج آخر، للاستئناس'}{seen && ' · فتحته'}</small></span></a>
}
export function Group({ k, vs }: { k: string; vs: Video[] }) {
  const [n, setN] = useState(STEP), rest = vs.length - n
  return <section className="exgroup"><h3>{k} <small>{vs.length}</small></h3><div className="rows">{vs.slice(0, n).map((v) => <Row key={v.id} v={v} />)}</div>
    {rest > 0 && <button className="btn ghost vmore" onClick={() => setN(n + STEP * 3)}>اعرض المزيد <small>بقي {rest}</small></button>}</section>
}
export function VideoList({ n }: { n: number }) {
  const [k, setK] = useState(''), [q, setQ] = useState(''), [by, setBy] = useState(''), [les, setLes] = useState('')
  const all = useMemo(() => VIDEOS.filter((v) => v.unit === n), [n]), people = useMemo(() => [...new Set(all.map((v) => v.by))].map((b) => [b, all.filter((v) => v.by === b).length] as const).sort((a, b) => b[1] - a[1]), [all])
  const words = plain(q).split(/\s+/).filter(Boolean), hit = all.filter((v) => (!by || v.by === by) && (!les || v.lesson === les) && (!words.length || words.every((w) => plain(`${v.title} ${v.by}`).includes(w))))
  const of = (x: string) => hit.filter((v) => v.kind === x), key = [q, by, les, k].join('|'), ls = LESSONS.filter((l) => all.some((v) => v.lesson === l.id))
  return <><div className="vfind"><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث: قذيفة، معايرة، 2024…" aria-label="ابحث في عناوين الفيديوهات" />
    {ls.length > 0 && <select value={les} onChange={(e) => setLes(e.target.value)} aria-label="الدرس"><option value="">كل الدروس</option>{ls.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}</select>}
    <select value={by} onChange={(e) => setBy(e.target.value)} aria-label="الأستاذ أو القناة"><option value="">كل الأساتذة</option>{people.map(([b, c]) => <option key={b} value={b}>{b} ({c})</option>)}</select></div>
    <div className="chips">{['', ...VKINDS].map((x) => <button key={x} className={k === x ? 'on' : ''} aria-pressed={k === x} onClick={() => setK(x)}>{x || 'الكل'} <small>{x ? of(x).length : hit.length}</small></button>)}</div>
    {VKINDS.filter((x) => (!k || k === x) && of(x).length).map((x) => <Group key={x + key} k={x} vs={of(x)} />)}
    {!hit.some((v) => !k || v.kind === k) && <p>لا يوجد فيديو بهذه الشروط. غيّر كلمة البحث أو اختر «كل الأساتذة».</p>}</>
}
/** بحث جاهز لكل درس: يجلب أحدث الفيديوهات حتى بعد صدور هذه النسخة */
const More = ({ n }: { n: number }) => <><h2>المزيد على يوتيوب</h2><p>بحث جاهز عن كل درس، يعرض أحدث الفيديوهات.</p><ul className="finds">{core(LESSONS.filter((l) => l.unit === n)).concat(unit(n).extra ? LESSONS.filter((l) => l.unit === n) : []).map((l) => <li key={l.id}><span>{l.title}</span><a href={find('شرح درس ' + l.title)} target="_blank" rel="noopener">شرح</a><a href={find('تمارين محلولة ' + l.title)} target="_blank" rel="noopener">تمارين</a></li>)}</ul></>
export const UnitVideos = ({ n }: { n: number }) => <><h2>ملخصات PDF للوحدة</h2><Docs n={n} /><h2>فيديوهات الوحدة</h2><p>تُفتح في يوتيوب وتحتاج إلى الإنترنت. الأكثر مشاهدة أولا. ترقيم الوحدات في العناوين يختلف من أستاذ إلى آخر، والفيديوهات القديمة قد تتبع برنامجا سابقا: قارن دائما مع الدرس.</p><ProfsStrip n={n} /><VideoList n={n} /><More n={n} /></>
export default function VideosPage() {
  const s = useStore(), us = UNITS.filter((u) => u.streams.includes(s.stream)), [n, setN] = useState(0), u = n && us.some((x) => x.n === n) ? n : 0
  return <><header className="top"><h1>فيديوهات وملخصات PDF</h1><p>{VIDEOS.filter((v) => !v.list).length} فيديو و{VIDEOS.filter((v) => v.list).length} قائمة تشغيل لأساتذة جزائريين: شرح وتمارين محلولة وحلول بكالوريا، مرتبة حسب الوحدات.</p><StreamPick /></header>
    <div className="wrap prose vpage"><div className="chips">{[{ n: 0, short: 'كل البرنامج' }, ...us].map((x) => <button key={x.n} className={u === x.n ? 'on' : ''} aria-pressed={u === x.n} onClick={() => setN(x.n)}>{x.short}</button>)}</div>
      {u ? <UnitVideos key={u} n={u} /> : <><h2>البرنامج كاملا وتصحيح المواضيع</h2><ProfsStrip /><VideoList n={0} /><h2>ملخصات PDF</h2>{us.map((x) => <section key={x.n}><h3>{x.title}</h3><Docs n={x.n} /></section>)}</>}</div></>
}
