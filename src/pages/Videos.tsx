import { useState } from 'react'
import { UNITS, unit } from '../content/units'
import { LESSONS, VIDEOS, VKINDS, core, type Video } from '../lib/content'
import { set, useStore } from '../lib/store'
import { Icon, Txt } from '../ui/bits'
import { StreamPick } from './Home'

const url = (v: Video) => `https://www.youtube.com/${v.id.startsWith('PL') ? 'playlist?list=' : 'watch?v='}${v.id}`
const find = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q + ' 3 ثانوي بكالوريا الجزائر')}`
const Row = ({ v }: { v: Video }) => {
  const s = useStore(), seen = s.vids[v.id]
  return <a className="row vid" href={url(v)} target="_blank" rel="noopener" onClick={() => set((o) => ({ vids: { ...o.vids, [v.id]: 1 } }))}><i className="play" style={{ background: v.unit ? unit(v.unit).color : 'var(--s1)' }}><Icon n={seen ? 'check' : v.id.startsWith('PL') ? 'list' : 'play'} s={18} /></i><span><b><Txt s={v.title} /></b><small>{v.id.startsWith('PL') ? 'قائمة تشغيل، عدة فيديوهات' : v.kind}{v.other && ' · منهاج آخر، للاستئناس'}{seen && ' · فتحته'}</small></span></a>
}
/** ملفات PDF: مولدة من محتوى التطبيق نفسه بالأمر npm run pdf. من دون VITE_PDF يفتح الزر صفحة الطباعة، فيحفظها المتصفح PDF */
export const DOCS = [['course', 'الدرس المفصل', 'كل دروس الوحدة بالبراهين والرسوم'], ['summary', 'الملخص', 'القوانين والبيانات وأهم الأفكار'], ['exercises', 'التمارين المحلولة', 'كل تمارين الوحدة مع الحل وسلم التنقيط']] as const
export const Docs = ({ n }: { n: number }) => <div className="docs">{DOCS.map(([k, t, d]) => <a key={k} className="panel" {...(!import.meta.env.VITE_PDF ? { href: `#print-${n}/${k}` } : { href: `./pdf/majal-u${n}-${k}.pdf`, target: '_blank', rel: 'noopener' })}><Icon n="text" s={22} /><b>{t} <small>PDF</small></b><p>{d}</p></a>)}</div>
export function VideoList({ n }: { n: number }) {
  const [k, setK] = useState(''), all = VIDEOS.filter((v) => v.unit === n), ks = VKINDS.filter((x) => all.some((v) => v.kind === x)), of = (x: string) => all.filter((v) => v.kind === x).sort((a, b) => +a.other - +b.other)
  return <><div className="chips">{['', ...ks].map((x) => <button key={x} className={k === x ? 'on' : ''} aria-pressed={k === x} onClick={() => setK(x)}>{x || 'الكل'} <small>{x ? of(x).length : all.length}</small></button>)}</div>
    {ks.filter((x) => !k || k === x).map((x) => <section key={x} className="exgroup"><h3>{x}</h3><div className="rows">{of(x).map((v) => <Row key={v.id} v={v} />)}</div></section>)}</>
}
/** بحث جاهز لكل درس: يجلب أحدث الفيديوهات حتى بعد صدور هذه النسخة */
const More = ({ n }: { n: number }) => <><h2>المزيد على يوتيوب</h2><p>بحث جاهز عن كل درس، يعرض أحدث الفيديوهات.</p><ul className="finds">{core(LESSONS.filter((l) => l.unit === n)).concat(unit(n).extra ? LESSONS.filter((l) => l.unit === n) : []).map((l) => <li key={l.id}><span>{l.title}</span><a href={find('شرح درس ' + l.title)} target="_blank" rel="noopener">شرح</a><a href={find('تمارين محلولة ' + l.title)} target="_blank" rel="noopener">تمارين</a></li>)}</ul></>
export const UnitVideos = ({ n }: { n: number }) => <><h2>ملخصات PDF للوحدة</h2><Docs n={n} /><h2>فيديوهات الوحدة</h2><p>تُفتح في يوتيوب وتحتاج إلى الإنترنت. الفيديوهات لأصحابها، وقد جُمعت من البحث بعناوينها: قارن دائما مع الدرس.</p><VideoList n={n} /><More n={n} /></>
export function VideosPage() {
  const s = useStore(), us = UNITS.filter((u) => u.streams.includes(s.stream)), [n, setN] = useState(0), u = n && us.some((x) => x.n === n) ? n : 0
  return <><header className="top"><h1>فيديوهات وملخصات PDF</h1><p>{VIDEOS.filter((v) => !v.id.startsWith('PL')).length} فيديو و{VIDEOS.filter((v) => v.id.startsWith('PL')).length} قائمة تشغيل: شرح وتمارين محلولة وحلول بكالوريا، مرتبة حسب الوحدات.</p><StreamPick /></header>
    <div className="wrap prose vpage"><div className="chips">{[{ n: 0, short: 'كل البرنامج' }, ...us].map((x) => <button key={x.n} className={u === x.n ? 'on' : ''} aria-pressed={u === x.n} onClick={() => setN(x.n)}>{x.short}</button>)}</div>
      {u ? <UnitVideos key={u} n={u} /> : <><h2>البرنامج كاملا وتصحيح المواضيع</h2><VideoList n={0} /><h2>ملخصات PDF</h2>{us.map((x) => <section key={x.n}><h3>{x.title}</h3><Docs n={x.n} /></section>)}</>}</div></>
}
