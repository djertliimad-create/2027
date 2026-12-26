import { SOURCE, unit } from '../content/units'
import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { EXERCISES, INDEX, LESSONS, PART, PARTS, core, forStream, lesson, type Part } from '../lib/content'
import { Fab } from '../ui/Chat'
import { AppBlocks, FreeBar, IdeaBlocks } from '../ui/Gate'
import { set, useStore } from '../lib/store'
import { SIMS, sim } from '../sims/defs'
import type { SimDef } from '../sims/types'
import { MAIN } from '../sims/calc'
import { Extra, Frame, Icon, M, Rich, slug } from '../ui/bits'
import { MiniLab } from '../ui/Lab'
import { Quiz } from '../ui/Quiz'
import { Pages } from '../ui/Pages'
import { Contents, HeadList, Near, Sheet, heads } from '../ui/Sheet'
import { StreamPick, UnitFrames } from './Home'

export const Units = () => <><header className="top"><h1>الدروس</h1><p>{SOURCE}.</p><a className="btn ghost" href="#index"><Icon n="list" /> فهرس الملخص: أين تجد كل صفحة</a> <a className="btn ghost" href="#videos"><Icon n="play" /> فيديوهات وملخصات PDF</a><StreamPick /></header><section className="board flush"><UnitFrames /></section></>
declare global { interface Window { /** صور مدمجة في نسخة الملف الواحد */ majalImages?: Record<string, string> } }
const UnitVideos = lazy(() => import('./Videos').then((m) => ({ default: m.UnitVideos })))
export const LabCard = ({ d, named }: { d: SimDef; named?: boolean }) => { const s = useStore(), u = unit(d.unit); return <a className="labcard" href={`#lab-${d.id}`}><Frame name={<><Icon n="cube" s={15} /> <bdi dir="ltr" lang="fr">{d.fr}</bdi></>} pill={s.labs[d.id] ? 'جرّبته' : undefined} style={{ '--c': u.stage } as React.CSSProperties}><img src={window.majalImages?.[d.id] ?? `./labs/${d.id}.webp`} alt="" loading="lazy" width="640" height="420" /><h3>{named && <small>{u.short}</small>}{d.title}{d.extra && <> <Extra /></>}</h3><M t={MAIN[d.id]} d /></Frame></a> }
export function Labs() {
  const s = useStore(), xs = SIMS.filter((d) => unit(d.unit).streams.includes(s.stream)).sort((a, b) => +!!a.extra - +!!b.extra || a.unit - b.unit)
  return <><header className="top"><h1>المخبر ثلاثي الأبعاد</h1><p>غيّر المقادير بيدك وراقب المشهد والمنحنى معا. {xs.length} مخبرا.</p></header>
    <div className="grid labs">{xs.map((d) => <LabCard key={d.id} d={d} named />)}</div>
    <p className="aside">أرسل لك أستاذك محاكاة أنشأها؟ <a href="#sim">افتحها هنا</a></p>
    {!unit(7).streams.includes(s.stream) && <p className="aside">مخابر «التطورات المهتزة» تظهر لشعبتي رياضيات وتقني رياضي. غيّر الشعبة من الصفحة الرئيسية لفتحها.</p>}</>
}
export const ExRow = ({ e }: { e: (typeof EXERCISES)[number] }) => { const s = useStore(); return <a className="row" href={`#ex-${e.id}`}><i className="dot" style={{ background: unit(e.unit).color }}>{s.ex[e.id] ? <Icon n="check" s={16} /> : null}</i><span><b>{e.title}{e.extra && <> <Extra /></>}</b><small>{e.source || unit(e.unit).short} · {['سهل', 'متوسط', 'صعب'][e.level - 1]}</small></span><em>{String(e.pts).replace('.', ',')} ن</em></a> }
/** التمارين مجموعة حسب مصدرها أو طريقتها، بالترتيب الذي وردت به */
export const ExGroups = ({ xs, first = 'تمارين أصلية' }: { xs: typeof EXERCISES; first?: string }) => { const gs = [...new Set(xs.map((e) => e.group))]; return <>{gs.map((g) => <section key={g} className="exgroup">{gs.length > 1 && <h3>{g || first}</h3>}<div className="rows">{xs.filter((e) => e.group === g).map((e) => <ExRow key={e.id} e={e} />)}</div></section>)}</> }
export const UnitTabs = ({ n, on }: { n: number; on: Part }) => <nav className="utabs" aria-label="أقسام الوحدة">{PARTS.map(([k, l, i]) => <a key={k} href={`#unit-${n}${k === 'lesson' ? '' : '/' + k}`} className={on === k ? 'on' : ''} aria-current={on === k ? 'page' : undefined}><Icon n={i} s={18} /><span>{l}</span></a>)}</nav>
/** دروس الوحدة كما تظهر في القائمة: دروس الملخص ثم دروس التوسع */
const lessonsOf = (n: number, stream: Parameters<typeof forStream>[1]) => { const ls = forStream(LESSONS, stream).filter((l) => l.unit === n), all = ls.length ? ls : LESSONS.filter((l) => l.unit === n), main = unit(n).extra ? all : core(all); return { main, all: [...main, ...all.filter((l) => !main.includes(l))] } }
export function UnitPage({ n, part }: { n: number; part: Part }) {
  const s = useStore(), u = unit(n), { main, all } = lessonsOf(n, s.stream), i = PARTS.findIndex(([k]) => k === part), [start] = useState(() => (all.find((l) => !s.done[l.id]) ?? all[0]).id), first = useRef(true)
  useEffect(() => { if (first.current) first.current = false; else scrollTo(0, 0) }, [part])
  // تبويب الدرس يفتح الدرس مكتوبا مباشرة: أول درس لم ينته بعد
  if (part === 'lesson') return <LessonPage id={start} />
  const link = (k: number, d: 'next' | 'prev') => PARTS[k] && <a className="btn ghost" href={`#unit-${n}${k ? '/' + PARTS[k][0] : ''}`}>{d === 'prev' && <Icon n="prev" />}{PARTS[k][1]}{d === 'next' && <Icon n="next" />}</a>
  const doc = part === 'summary' || part === 'data' || part === 'ideas', bs = doc || part === 'apps' ? PART[n][part] : [], title = { summary: 'ملخص الدرس', data: 'البيانات والرسوم', ideas: 'أهم الأفكار', apps: 'تطبيقات مباشرة', labs: 'المحاكاة', videos: 'الفيديوهات وملفات PDF' }[part]
  return <div className={doc ? 'doc' : 'doc wide'}>
    {doc && <Contents label={`محتوى الصفحة: ${title}`}><b>{title}</b><HeadList hs={heads(bs)} /></Contents>}
    <div className="dmain"><UnitTabs n={n} on={part} />
      {(part === 'ideas' || part === 'apps') && <FreeBar />}
      {doc ? <Pages key={'p-' + part} n={n} tag={title} title={title} fr={u.fr} bs={bs} print="summary" body={part === 'ideas' ? (x) => <IdeaBlocks n={n} bs={x} /> : undefined} /> : bs.length > 0 ? <Sheet key={'p-' + part} n={n} tag={u.kind} title={title} fr={u.fr} bs={bs} print="exercises" body={(x) => <AppBlocks n={n} bs={x} />} /> : <header className="phead"><small>الوحدة {n}: {u.title}</small><h1>{title}</h1></header>}
      <div className="upart prose" key={part}>
        {part === 'labs' && <><p>غيّر المقادير وراقب المشهد والمنحنى معا، ثم قارن مع القانون في الملخص.</p><div className="grid labs">{SIMS.filter((d) => d.unit === n).map((d) => <LabCard key={d.id} d={d} />)}</div></>}
        {part === 'videos' && <Suspense fallback={<p className="vwait">جار تحميل الفيديوهات…</p>}><UnitVideos n={n} /></Suspense>}
        {part === 'apps' && <><h2>تمارين شاملة محلولة بسلم التنقيط</h2><ExGroups xs={EXERCISES.filter((e) => e.unit === n)} /><h2>اختبار الوحدة</h2><Quiz key={n} id={`unit-${u.quiz}`} qs={main.flatMap((l) => l.quiz)} /></>}
        <div className="upnext">{link(i - 1, 'prev') || <span />}{link(i + 1, 'next')}</div>
      </div></div>
  </div>
}
export const IndexPage = () => <><header className="top"><h1>فهرس الملخص</h1><p>كل صفحة من صفحات الملخص الـ {INDEX.length}، وأين تجد محتواها في التطبيق.</p></header><ol className="index">{INDEX.map((p) => <li key={p.n}><b>ص {p.n}</b><span><Rich s={p.title} /></span><div>{p.at.map((a) => <a key={a.lesson + a.h} href={`#lesson-${a.lesson}${a.h >= 0 ? `/${slug(a.h)}` : ''}`}><Rich s={a.title} /></a>)}</div></li>)}</ol></>
export function LessonPage({ id }: { id: string }) {
  const s = useStore(), l = lesson(id)
  if (!l) return <p className="aside">هذا الدرس غير موجود. <a href="#units">عد إلى الدروس</a></p>
  const u = unit(l.unit), all = lessonsOf(l.unit, s.stream).all, unitLs = all.includes(l) ? all : [...all, l], vis = LESSONS.filter((x) => x.streams.includes(s.stream) || x.unit === l.unit), ls = [...core(vis), ...vis.filter((x) => x.extra)], i = ls.indexOf(l), d = l.sim ? sim(l.sim) : undefined, hs = heads(l.blocks), k = unitLs.indexOf(l) + 1
  return <div className="doc">
    <Contents label={`الدرس ${k} من ${unitLs.length}: ${l.title}`}><b>دروس الوحدة {u.n}</b><ol className="ls">{unitLs.map((x, j) => <li key={x.id} className={x === l ? 'on' : ''}><a href={`#lesson-${x.id}`} aria-current={x === l ? 'page' : undefined}><i>{s.done[x.id] ? <Icon n="check" s={14} /> : j + 1}</i><span>{x.title}{x.extra && !u.extra && <> <Extra /></>}</span></a>{x === l && <HeadList hs={[...hs, { id: 'quiz', n: '', s: 'اختبر نفسك' }]} />}</li>)}</ol></Contents>
    <div className="dmain"><UnitTabs n={u.n} on="lesson" />
      <Pages n={u.n} tag={`الدرس ${k} من ${unitLs.length}`} title={l.title} fr={l.fr} bs={l.blocks} print="course" />
      <div className="upart prose">
        {d && <><h2>جرّب بنفسك: {d.title}</h2><section className="embed"><Near><MiniLab key={d.id} def={d} fields={2} /></Near><a className="btn ghost" href={`#lab-${d.id}`}>افتح المخبر كاملا</a></section></>}
        <h2 id="quiz">اختبر نفسك</h2><Quiz key={l.id} id={l.id} qs={l.quiz} />
        <footer><button className={`btn ${s.done[l.id] ? 'ok' : ''}`} onClick={() => set((o) => { const done = { ...o.done }; if (done[l.id]) delete done[l.id]; else done[l.id] = 1; return { done } })}>{s.done[l.id] ? <><Icon n="check" /> أنهيت هذا الدرس</> : 'ضع علامة: أنهيت الدرس'}</button>
          <span>{ls[i - 1] && <a href={`#lesson-${ls[i - 1].id}`}><Icon n="prev" /> {ls[i - 1].title}</a>}{ls[i + 1] && <a href={`#lesson-${ls[i + 1].id}`}>{ls[i + 1].title} <Icon n="next" /></a>}</span></footer>
      </div></div><Fab id={`lesson-${l.id}`} /></div>
}
