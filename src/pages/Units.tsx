import { SOURCE, unit } from '../content/units'
import { EXERCISES, LESSONS, core, forStream, lesson } from '../lib/content'
import { set, useStore } from '../lib/store'
import { SIMS, sim } from '../sims/defs'
import type { SimDef } from '../sims/types'
import { Art, Blocks, Extra, Frame, Icon, Rich, slug } from '../ui/bits'
import { MiniLab } from '../ui/Lab'
import { Quiz } from '../ui/Quiz'
import { StreamPick, UnitFrames } from './Home'

export const Units = () => <><header className="top"><h1>الدروس</h1><p>{SOURCE}.</p><StreamPick /></header><section className="board flush"><UnitFrames /></section></>
declare global { interface Window { /** صور مدمجة في نسخة الملف الواحد */ majalImages?: Record<string, string> } }
export const LabCard = ({ d, named }: { d: SimDef; named?: boolean }) => { const s = useStore(), u = unit(d.unit); return <a className="labcard" href={`#lab-${d.id}`}><Frame name={<><Icon n="cube" s={15} /> <bdi dir="ltr" lang="fr">{d.fr}</bdi></>} pill={s.labs[d.id] ? 'جرّبته' : undefined} style={{ '--c': u.stage } as React.CSSProperties}><img src={window.majalImages?.[d.id] ?? `./labs/${d.id}.webp`} alt="" loading="lazy" width="640" height="420" /><h3>{named && <small>{u.short}</small>}{d.title}{d.extra && <> <Extra /></>}</h3></Frame></a> }
export function Labs() {
  const s = useStore(), xs = SIMS.filter((d) => unit(d.unit).streams.includes(s.stream)).sort((a, b) => +!!a.extra - +!!b.extra || a.unit - b.unit)
  return <><header className="top"><h1>المخبر ثلاثي الأبعاد</h1><p>غيّر المقادير بيدك وراقب المشهد والمنحنى معا. {xs.length} مخبرا.</p></header>
    <div className="grid labs">{xs.map((d) => <LabCard key={d.id} d={d} named />)}</div>
    {!unit(7).streams.includes(s.stream) && <p className="aside">مخابر «التطورات المهتزة» تظهر لشعبتي رياضيات وتقني رياضي. غيّر الشعبة من الصفحة الرئيسية لفتحها.</p>}</>
}
export const ExRow = ({ e }: { e: (typeof EXERCISES)[number] }) => { const s = useStore(); return <a className="row" href={`#ex-${e.id}`}><i className="dot" style={{ background: unit(e.unit).color }}>{s.ex[e.id] ? <Icon n="check" s={16} /> : null}</i><span><b>{e.title}{e.extra && <> <Extra /></>}</b><small>{unit(e.unit).short} · {['سهل', 'متوسط', 'صعب'][e.level - 1]}</small></span><em>{String(e.pts).replace('.', ',')} ن</em></a> }
export function UnitPage({ n }: { n: number }) {
  const s = useStore(), u = unit(n), ls = forStream(LESSONS, s.stream).filter((l) => l.unit === n), all = ls.length ? ls : LESSONS.filter((l) => l.unit === n), main = u.extra ? all : core(all), more = all.filter((l) => !main.includes(l))
  const row = (l: (typeof LESSONS)[number]) => <a key={l.id} className="row" href={`#lesson-${l.id}`}><i className="dot" style={{ background: u.color }}>{s.done[l.id] ? <Icon n="check" s={16} /> : null}</i><span><b>{l.title}</b><small dir="ltr">{l.fr}</small></span><em>{l.minutes} د</em></a>
  return <>
    <header className="uhead" style={{ background: u.color }}><div><small>الوحدة {u.n} · {u.kind}</small><h1>{u.title}</h1><p>{u.blurb}</p></div><Art n={n} /></header>
    {u.extra && <p className="aside">هذه الوحدة خارج الملخص المرجعي: أبقيناها لمن يريد التوسع من شعبتي رياضيات وتقني رياضي، ولا تُحسب في التقدم ولا في الموضوع التجريبي.</p>}
    <div className="cols"><section><h2>الدروس</h2><div className="rows">{main.map(row)}</div>{more.length > 0 && <><h2>للتوسع، خارج الملخص</h2><div className="rows">{more.map(row)}</div></>}
      <h2>التمارين المحلولة</h2><div className="rows">{EXERCISES.filter((e) => e.unit === n).map((e) => <ExRow key={e.id} e={e} />)}</div></section>
      <section><h2>المخابر</h2><div className="grid two">{SIMS.filter((d) => d.unit === n).map((d) => <LabCard key={d.id} d={d} />)}</div></section></div>
    <section className="wrap"><h2>اختبار الوحدة</h2><Quiz key={n} id={`unit-${u.quiz}`} qs={main.flatMap((l) => l.quiz)} /></section>
  </>
}
const GLYPH: Record<string, string> = { h: 'text' }
export function LessonPage({ id }: { id: string }) {
  const s = useStore(), l = lesson(id)
  if (!l) return <p className="aside">هذا الدرس غير موجود. <a href="#units">عد إلى الدروس</a></p>
  const u = unit(l.unit), vis = LESSONS.filter((x) => x.streams.includes(s.stream) || x.unit === l.unit), ls = [...core(vis), ...vis.filter((x) => x.extra)], i = ls.indexOf(l), d = l.sim ? sim(l.sim) : undefined
  return <div className="lesson">
    <nav className="outline" aria-label="محتوى الدرس"><b>محتوى الدرس</b>{l.blocks.map((b, j) => b.t === 'h' && <button key={j} onClick={() => document.getElementById(slug(j))?.scrollIntoView({ behavior: 'smooth' })}><Icon n={GLYPH.h} s={16} /><span><Rich s={b.s} /></span></button>)}<button onClick={() => document.getElementById('quiz')?.scrollIntoView({ behavior: 'smooth' })}><Icon n="check" s={16} />اختبر نفسك</button></nav>
    <article className="prose"><header style={{ background: u.color }}><a href={`#unit-${u.n}`}>الوحدة {u.n} · {u.short}</a><h1>{l.title}</h1><p dir="ltr">{l.fr}</p>{l.extra && <Extra />}</header>
      {d && <section className="embed"><MiniLab key={d.id} def={d} fields={2} /><a className="btn ghost" href={`#lab-${d.id}`}>افتح المخبر كاملا: {d.title}</a></section>}
      <Blocks bs={l.blocks} anchors />
      <h2 id="quiz">اختبر نفسك</h2><Quiz key={l.id} id={l.id} qs={l.quiz} />
      <footer><button className={`btn ${s.done[l.id] ? 'ok' : ''}`} onClick={() => set((o) => { const done = { ...o.done }; if (done[l.id]) delete done[l.id]; else done[l.id] = 1; return { done } })}>{s.done[l.id] ? <><Icon n="check" /> أنهيت هذا الدرس</> : 'ضع علامة: أنهيت الدرس'}</button>
        <span>{ls[i - 1] && <a href={`#lesson-${ls[i - 1].id}`}><Icon n="prev" /> {ls[i - 1].title}</a>}{ls[i + 1] && <a href={`#lesson-${ls[i + 1].id}`}>{ls[i + 1].title} <Icon n="next" /></a>}</span></footer>
    </article></div>
}
