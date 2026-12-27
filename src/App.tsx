import { Suspense, lazy, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { SOURCE, STREAMS, unit } from './content/units'
import { LESSONS, PARTS, forStream, type Part } from './lib/content'
import { go, useRoute } from './lib/route'
import { KINDS, content, search } from './lib/search'
import { useStore } from './lib/store'
import { useAccount } from './lib/account'
import { openTutor, useEngine, useSide } from './lib/tutor'
import { AccountPage, Entry, Recovery } from './pages/Account'
import { AdminPage, SubscribePage } from './pages/Subscribe'
import { BuildPage, SimPage } from './pages/Build'
import { ClassPage } from './pages/Class'
import { CoachPage } from './pages/Coach'
import Home from './pages/Home'
import LabPage from './pages/LabPage'
import { MakerPage } from './pages/Maker'
import { MakerEdit } from './pages/MakerEdit'
import { MakerGuide } from './pages/MakerGuide'
import { ExamPage, ExercisePage, Exercises } from './pages/Practice'
import { Cards, Formulas, Glossary } from './pages/Review'
import { PrepPage } from './pages/Prep'
import { PrintPage } from './pages/Print'
import { SearchPage, askAbout, link } from './pages/Search'
import { ToolsPage } from './pages/Tools'
import { IndexPage, Labs, LessonPage, UnitPage, Units } from './pages/Units'
import { Icon, Rich } from './ui/bits'
import { Drawer } from './ui/Chat'
import { Paywall } from './ui/Gate'
import { useSub } from './lib/free'

/** قائمة الفيديوهات كبيرة: تُحمّل عند فتحها فقط */
const VideosPage = lazy(() => import('./pages/Videos')), TeachPage = lazy(() => import('./pages/Teach')), BacPage = lazy(() => import('./pages/Bac'))
const NAV = [['home', 'الرئيسية', 'home'], ['units', 'الدروس', 'book'], ['lab', 'المخبر', 'lab'], ['exercises', 'التمارين', 'pen'], ['review', 'المراجعة', 'cards'], ['coach', 'أستاذي', 'coach']] as const
const section = (r: string) => (/^(unit|lesson|index|videos)/.test(r) ? 'units' : r.startsWith('lab') ? 'lab' : /^(ex|teach|bac)/.test(r) ? 'exercises' : /^(review|formulas|glossary|tools)/.test(r) ? 'review' : /^(coach|class|maker|build|sim|prep)/.test(r) ? 'coach' : r === 'home' ? 'home' : '')
const plainQuery = (x = '') => { try { return decodeURIComponent(x) } catch { return x } }
function Page({ r }: { r: string }) {
  const [id, sub] = r.slice(r.indexOf('-') + 1).split('/'), [p, x, y, z] = r.split('/'), s = useStore()
  if (r === 'units') return <Units />
  if (/^unit-[1-7](\/|$)/.test(r)) return <UnitPage key={id} n={+id} part={PARTS.find(([k]) => k === sub)?.[0] ?? ('lesson' satisfies Part)} />
  if (r === 'videos') return <Suspense fallback={<p className="vwait">جار تحميل الفيديوهات…</p>}><VideosPage /></Suspense>
  if (/^print-[1-7](\/|$)/.test(r)) return <PrintPage key={r} n={+id} doc={sub} />
  if (r === 'index') return <IndexPage />
  if (r.startsWith('lesson-')) return <LessonPage key={id} id={id} />
  if (r === 'lab') return <Labs />
  if (r.startsWith('lab-')) return <LabPage id={id} />
  if (r === 'exercises') return <Exercises />
  if (r.startsWith('ex-')) return <ExercisePage key={id} id={id} />
  if (r === 'exam') return <ExamPage />
  if (r === 'review') return <Cards />
  if (p === 'formulas') return <Formulas at={x} />
  if (p === 'glossary') return <Glossary />
  if (p === 'search') return <SearchPage q={plainQuery(x)} />
  if (p === 'tools') return <ToolsPage tab={x} />
  if (p === 'maker') return x === 'guide' ? <MakerGuide /> : x === 'edit' ? <MakerEdit /> : <MakerPage />
  if (p === 'build') return <BuildPage id={x} sub={y} />
  if (p === 'sim') return <SimPage code={x ?? ''} />
  if (p === 'prep') return <PrepPage id={x} />
  if (p === 'teach') return <Suspense fallback={<p className="vwait">جار تحضير السبورة…</p>}><TeachPage kind={x} a={y} b={z} /></Suspense>
  if (p === 'bac') return <Suspense fallback={<p className="vwait">جار فتح الأرشيف…</p>}><BacPage at={x} /></Suspense>
  if (p === 'coach') return <CoachPage tab={x} id={y} />
  if (p === 'class') return <ClassPage id={x} />
  if (p === 'account') return <AccountPage />
  if (p === 'subscribe') return <SubscribePage />
  if (p === 'admin') return <AdminPage />
  if (p === 'entry' || !s.seen) return <Entry mode={x} />
  return <Home />
}
/** بحث سريع بنفس محرك صفحة البحث */
function Finder({ close }: { close: () => void }) {
  const s = useStore(), e = useEngine(), [q, setQ] = useState(''), [k, setK] = useState(0), ref = useRef<HTMLDialogElement>(null), dq = useDeferredValue(q.trim())
  useEffect(() => { ref.current!.showModal(); const t = setTimeout(content, 60); return () => clearTimeout(t) }, [])
  const hits = useMemo(() => (dq ? search(dq, { stream: s.stream, typing: true, n: 7 }).hits : []), [dq, s.stream]), out = (f: () => void) => () => { close(); f() }
  const rows = dq ? [...hits.map((h) => ({ id: h.d.ref, t: h.d.title, x: h.d.kind === 'lesson' && h.d.ref.includes('/') ? h.d.sub : h.d.unit && h.d.kind !== 'page' ? unit(h.d.unit).short : '', k: KINDS[h.d.kind], i: '', f: out(() => go(h.d.ref)) })), { id: '+all', t: hits.length ? 'كل النتائج' : 'افتح صفحة البحث', x: '', k: '', i: 'search', f: out(() => go(link(dq))) }, ...(e === 'server' || e === 'sample' ? [{ id: '+ask', t: 'اسأل الأستاذ عن هذا', x: '', k: '', i: 'coach', f: out(() => askAbout(dq)) }] : [])]
    : forStream(LESSONS, s.stream).slice(0, 8).map((l) => ({ id: l.id, t: l.title, x: l.fr, k: 'درس', i: '', f: out(() => go(`lesson-${l.id}`)) }))
  return <dialog ref={ref} className="finder" onClose={close} onClick={(x) => x.target === ref.current && close()}><div><label className="srow"><Icon n="search" /><input id="finder" autoFocus placeholder="فكرة، قانون، رمز، أو كلمة بالفرنسية" aria-label="بحث" value={q} onChange={(x) => { setQ(x.target.value); setK(0) }} onKeyDown={(x) => { if (x.key === 'ArrowDown') { x.preventDefault(); setK(Math.min(rows.length - 1, k + 1)) } if (x.key === 'ArrowUp') { x.preventDefault(); setK(Math.max(0, k - 1)) } if (x.key === 'Enter') { x.preventDefault(); rows[k]?.f() } }} /></label>
    {rows.map((a, i) => <button key={a.id} className={i === k ? 'on' : ''} onClick={a.f} onPointerMove={() => setK(i)}>{a.i && <Icon n={a.i} s={18} />}<b><Rich s={a.t} /></b><small dir="auto">{a.x}</small><em>{a.k}</em></button>)}</div></dialog>
}
export default function App() {
  const r = useRoute(), s = useStore(), a = useAccount(), side = useSide(), sub = useSub(), teacher = s.role === 'teacher', on = section(r), [find, setFind] = useState(false), main = useRef<HTMLElement>(null), first = useRef(true)
  // في هذه الأدوات كل عنوان فرعي صفحة كاملة: نبدأ من أعلاها
  const page = /^(maker|build|prep|teach|bac)\//.test(r) ? r : r.split('/')[0], at = r.split('/').slice(1).find((x) => /^[hft]-/.test(x)), was = useRef(page)
  useEffect(() => {
    // رابط من المحادثة إلى نفس الصفحة: على الشاشة الواسعة تبقى المحادثة مفتوحة بجانبه
    if (was.current !== page || innerWidth < 1080) openTutor(null); was.current = page
    if (first.current) first.current = false; else main.current?.focus({ preventScroll: true })
    const to = at && document.getElementById(at); if (!to) { scrollTo(0, 0); return }
    to.classList.add('here'); setTimeout(() => to.classList.remove('here'), 2600)
    // وصول الخطوط يعيد توزيع الأوراق: نبقى على القسم المطلوب إلى أن يتحرك القارئ
    const o = new ResizeObserver(() => to.scrollIntoView()), stop = () => o.disconnect(), ev = ['wheel', 'touchstart', 'pointerdown', 'keydown'], t = setTimeout(stop, 4000)
    o.observe(main.current!); ev.forEach((e) => addEventListener(e, stop, { once: true, passive: true }))
    return () => { stop(); clearTimeout(t); ev.forEach((e) => removeEventListener(e, stop)) }
  }, [page, at])
  useEffect(() => { const f = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && (e.key === '/' || e.key === 'k')) { e.preventDefault(); setFind(true) } }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [])
  return <><header className="bar"><a className="brand" href="#home"><svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#0f6b6b" /><g fill="none" strokeWidth="4"><ellipse cx="32" cy="32" rx="19" ry="8" stroke="#d9ccf5" transform="rotate(-35 32 32)" /><ellipse cx="32" cy="32" rx="19" ry="8" stroke="#a9e0c9" transform="rotate(35 32 32)" /></g><circle cx="32" cy="32" r="5.5" fill="#f7baa9" /></svg>المسار الصحيح</a>
    <nav className="nav" aria-label="الأقسام">{NAV.map(([h, l, i]) => (h === 'coach' && teacher ? ['class', 'أقسامي', 'users', h] : [h, l, i, h])).map(([h, l, i, k]) => <a key={k} href={`#${h}`} className={on === k ? 'on' : ''} aria-current={on === k ? 'page' : undefined}><Icon n={i} /><span>{l}</span></a>)}</nav>
    <button className="find" onClick={() => setFind(true)} aria-label="بحث"><Icon n="search" s={18} /><span>بحث</span></button>{!sub && <a className="buy" href="#subscribe"><Icon n="card" s={18} /><span>اشترك</span></a>}<a className="st" href={s.seen ? '#account' : '#entry'} aria-label={s.seen ? 'حسابي' : 'دخول'}><Icon n="user" s={18} /><span>{!s.seen ? 'دخول' : s.name || STREAMS[s.stream].name}</span></a></header>
    <main ref={main} tabIndex={-1} className={r.startsWith('lab-') ? 'full' : ''}>{a.recovery ? <Recovery /> : <Page r={r} />}</main>
    {!r.startsWith('lab-') && <footer className="foot"><p>المسار الصحيح: محتوى مكتوب للتطبيق، {SOURCE}. تحقق مع أستاذك من آخر تعديلات التدرج السنوي. {a.user ? 'تقدمك محفوظ في حسابك.' : 'يُحفظ تقدمك في هذا الجهاز فقط.'}</p></footer>}
    {side && <Drawer key={side} id={side} close={() => openTutor(null)} />}
    {find && <Finder close={() => setFind(false)} />}
    <Paywall /></>
}
