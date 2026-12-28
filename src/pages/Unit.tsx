import { unit } from '../content/units'
import { Suspense, lazy, use, useEffect, useRef, useState } from 'react'
import { keyed } from '../lib/blocks'
import { EXERCISES, LESSONS, PARTS, core, forStream, lesson, type Part } from '../lib/catalog'
import { loadUnit } from '../lib/load'
import { ExGroups } from '../ui/ExList'
import { Fab } from '../ui/Fab'
import { FreeBar } from '../ui/Gate'
import { AppBlocks, IdeaBlocks, UnitTools } from '../ui/Ideas'
import { set, useStore, studied } from '../lib/store'
import { SIMS, sim } from '../sims/defs'
import { Extra, Icon } from '../ui/bits'
import { MiniLab } from '../ui/Lab'
import { Quiz } from '../ui/Quiz'
import { Pages } from '../ui/Pages'
import { Contents, HeadList, Near, Sheet, heads } from '../ui/Sheet'
import { LabCard } from './Labs'

const UnitVideos = lazy(() => import('./Videos').then((m) => ({ default: m.UnitVideos })))
export const UnitTabs = ({ n, on }: { n: number; on: Part }) => <nav className="utabs" aria-label="أقسام الوحدة">{PARTS.map(([k, l, i]) => <a key={k} href={`#unit-${n}${k === 'lesson' ? '' : '/' + k}`} className={on === k ? 'on' : ''} aria-current={on === k ? 'page' : undefined}><Icon n={i} s={18} /><span>{l}</span></a>)}</nav>
/** دروس الوحدة كما تظهر في القائمة: دروس الملخص ثم دروس التوسع */
const lessonsOf = (n: number, stream: Parameters<typeof forStream>[1]) => { const ls = forStream(LESSONS, stream).filter((l) => l.unit === n), all = ls.length ? ls : LESSONS.filter((l) => l.unit === n), main = unit(n).extra ? all : core(all); return { main, all: [...main, ...all.filter((l) => !main.includes(l))] } }
export function UnitPage({ n, part }: { n: number; part: Part }) {
  const s = useStore(), u = unit(n), { main, all } = lessonsOf(n, s.stream), i = PARTS.findIndex(([k]) => k === part), [start] = useState(() => (all.find((l) => !s.done[l.id]) ?? all[0]).id), first = useRef(true)
  useEffect(() => { if (first.current) first.current = false; else scrollTo(0, 0) }, [part])
  // تبويب الدرس يفتح الدرس مكتوبا مباشرة: أول درس لم ينته بعد
  const body = use(loadUnit(n))
  if (part === 'lesson') return <LessonPage id={start} />
  const link = (k: number, d: 'next' | 'prev') => PARTS[k] && <a className="btn ghost" href={`#unit-${n}${k ? '/' + PARTS[k][0] : ''}`}>{d === 'prev' && <Icon n="prev" />}{PARTS[k][1]}{d === 'next' && <Icon n="next" />}</a>
  const doc = part === 'summary' || part === 'data' || part === 'ideas', bs = doc || part === 'apps' ? body.part[part] : [], title = { summary: 'ملخص الدرس', data: 'البيانات والرسوم', ideas: 'أهم الأفكار', apps: 'تطبيقات مباشرة', labs: 'المحاكاة', videos: 'الفيديوهات وملفات PDF' }[part]
  return <div className={doc ? 'doc' : 'doc wide'}>
    {doc && <Contents label={`محتوى الصفحة: ${title}`}><b>{title}</b><HeadList hs={heads(bs)} /></Contents>}
    <div className="dmain"><UnitTabs n={n} on={part} />
      {(part === 'ideas' || part === 'apps') && <FreeBar />}
      {(part === 'data' || part === 'ideas' || part === 'apps') && <UnitTools n={n} t={part === 'data' ? 'بيانات تتحكم فيها' : part === 'ideas' ? 'أدوات لتجربة الأفكار' : 'أدوات خاصة بهذه الوحدة'} />}
      {doc ? <Pages key={'p-' + part} n={n} tag={title} title={title} fr={u.fr} bs={bs} print="summary" body={part === 'ideas' ? (x) => <IdeaBlocks n={n} bs={x} /> : undefined} /> : bs.length > 0 ? <Sheet key={'p-' + part} n={n} tag={u.kind} title={title} fr={u.fr} bs={bs} print="exercises" body={(x) => <AppBlocks n={n} bs={x} />} /> : <header className="phead"><small>الوحدة {n}: {u.title}</small><h1>{title}</h1></header>}
      <div className="upart prose" key={part}>
        {part === 'labs' && <><p>غيّر المقادير وراقب المشهد والمنحنى معا، ثم قارن مع القانون في الملخص.</p><div className="grid labs">{SIMS.filter((d) => d.unit === n).map((d) => <LabCard key={d.id} d={d} />)}</div></>}
        {part === 'videos' && <Suspense fallback={<p className="vwait">جار تحميل الفيديوهات…</p>}><UnitVideos n={n} /></Suspense>}
        {part === 'apps' && <><h2>تمارين شاملة محلولة بسلم التنقيط</h2><ExGroups xs={EXERCISES.filter((e) => e.unit === n)} /><h2>اختبار الوحدة</h2><Quiz key={n} id={`unit-${u.quiz}`} qs={body.lessons.filter((l) => main.some((m) => m.id === l.id)).flatMap(keyed)} /></>}
        <div className="upnext">{link(i - 1, 'prev') || <span />}{link(i + 1, 'next')}</div>
      </div></div>
  </div>
}
export function LessonPage({ id }: { id: string }) {
  const s = useStore(), l = lesson(id), body = l && use(loadUnit(l.unit)).lessons.find((x) => x.id === id)
  if (!l || !body) return <p className="aside">هذا الدرس غير موجود. <a href="#units">عد إلى الدروس</a></p>
  const u = unit(l.unit), all = lessonsOf(l.unit, s.stream).all, unitLs = all.includes(l) ? all : [...all, l], vis = LESSONS.filter((x) => x.streams.includes(s.stream) || x.unit === l.unit), ls = [...core(vis), ...vis.filter((x) => x.extra)], i = ls.indexOf(l), d = l.sim ? sim(l.sim) : undefined, hs = heads(body.blocks), k = unitLs.indexOf(l) + 1
  return <div className="doc">
    <Contents label={`الدرس ${k} من ${unitLs.length}: ${l.title}`}><b>دروس الوحدة {u.n}</b><ol className="ls">{unitLs.map((x, j) => <li key={x.id} className={x === l ? 'on' : ''}><a href={`#lesson-${x.id}`} aria-current={x === l ? 'page' : undefined}><i>{s.done[x.id] ? <Icon n="check" s={14} /> : j + 1}</i><span>{x.title}{x.extra && !u.extra && <> <Extra /></>}</span></a>{x === l && <HeadList hs={[...hs, { id: 'h-quiz', n: '', s: 'اختبر نفسك' }]} />}</li>)}</ol></Contents>
    <div className="dmain"><UnitTabs n={u.n} on="lesson" />
      <Pages n={u.n} tag={`الدرس ${k} من ${unitLs.length}`} title={l.title} fr={l.fr} bs={body.blocks} print="course" />
      <div className="upart prose">
        {d && <><h2>جرّب بنفسك: {d.title}</h2><section className="embed"><Near><MiniLab key={d.id} def={d} fields={2} /></Near><a className="btn ghost" href={`#lab-${d.id}`}>افتح المخبر كاملا</a></section></>}
        <h2 id="h-quiz">اختبر نفسك</h2><Quiz key={l.id} id={l.id} qs={keyed(body)} />
        <footer><button className={`btn ${s.done[l.id] ? 'ok' : ''}`} onClick={() => set((o) => { const done = { ...o.done }; if (done[l.id]) delete done[l.id]; else { done[l.id] = 1; setTimeout(() => studied('l')) } return { done } })}>{s.done[l.id] ? <><Icon n="check" /> أنهيت هذا الدرس</> : 'ضع علامة: أنهيت الدرس'}</button>
          <span>{ls[i - 1] && <a href={`#lesson-${ls[i - 1].id}`}><Icon n="prev" /> {ls[i - 1].title}</a>}{ls[i + 1] && <a href={`#lesson-${ls[i + 1].id}`}>{ls[i + 1].title} <Icon n="next" /></a>}</span></footer>
      </div></div><Fab id={`lesson-${l.id}`} /></div>
}
