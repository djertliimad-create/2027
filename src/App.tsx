import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { SOURCE, STREAMS, UNITS } from './content/units'
import { EXERCISES, FORMULAS, LESSONS, PARTS, TERMS, forStream, type Part } from './lib/content'
import { go, useRoute } from './lib/route'
import { useStore } from './lib/store'
import { useAccount } from './lib/account'
import { openTutor, useSide } from './lib/tutor'
import { AccountPage, AdminPage, Entry, Recovery, SubscribePage } from './pages/Account'
import { ClassPage } from './pages/Class'
import { CoachPage } from './pages/Coach'
import Home from './pages/Home'
import LabPage from './pages/LabPage'
import { ExamPage, ExercisePage, Exercises } from './pages/Practice'
import { Cards, Formulas, Glossary } from './pages/Review'
import { PrintPage } from './pages/Print'
import { IndexPage, Labs, LessonPage, UnitPage, Units } from './pages/Units'
import { SIMS } from './sims/defs'
import { Icon, Rich } from './ui/bits'
import { Drawer } from './ui/Chat'

/** قائمة الفيديوهات كبيرة: تُحمّل عند فتحها فقط */
const VideosPage = lazy(() => import('./pages/Videos'))
const NAV = [['home', 'الرئيسية', 'home'], ['units', 'الدروس', 'book'], ['lab', 'المخبر', 'lab'], ['exercises', 'التمارين', 'pen'], ['review', 'المراجعة', 'cards'], ['coach', 'أستاذي', 'coach']] as const
const section = (r: string) => (/^(unit|lesson|index|videos)/.test(r) ? 'units' : r.startsWith('lab') ? 'lab' : /^ex/.test(r) ? 'exercises' : /^(review|formulas|glossary)/.test(r) ? 'review' : /^(coach|class)/.test(r) ? 'coach' : r === 'home' ? 'home' : '')
function Page({ r }: { r: string }) {
  const [id, sub] = r.slice(r.indexOf('-') + 1).split('/'), [p, x, y] = r.split('/'), s = useStore()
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
  if (r === 'formulas') return <Formulas />
  if (r === 'glossary') return <Glossary />
  if (p === 'coach') return <CoachPage tab={x} id={y} />
  if (p === 'class') return <ClassPage id={x} />
  if (p === 'account') return <AccountPage />
  if (p === 'subscribe') return <SubscribePage />
  if (p === 'admin') return <AdminPage />
  if (p === 'entry' || !s.seen) return <Entry mode={x} />
  return <Home />
}
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[أإآ]/g, 'ا')
function Finder({ close }: { close: () => void }) {
  const s = useStore(), [q, setQ] = useState(''), [k, setK] = useState(0), ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current!.showModal() }, [])
  const all = [...LESSONS.map((l) => ({ h: `lesson-${l.id}`, t: l.title, k: 'درس', x: l.fr })), ...SIMS.map((d) => ({ h: `lab-${d.id}`, t: d.title, k: 'مخبر', x: d.fr })), ...forStream(EXERCISES, s.stream).map((e) => ({ h: `ex-${e.id}`, t: e.title, k: 'تمرين', x: '' })), ...UNITS.map((u) => ({ h: `unit-${u.n}`, t: u.title, k: 'وحدة', x: u.fr })), ...UNITS.flatMap((u) => PARTS.slice(1).map(([k, l]) => ({ h: `unit-${u.n}/${k}`, t: `${l}: ${u.short}`, k: 'قسم', x: '' }))), { h: 'index', t: 'فهرس الملخص، 59 صفحة', k: 'فهرس', x: '' }, { h: 'videos', t: 'فيديوهات وملخصات PDF', k: 'صفحة', x: '' }, { h: 'coach', t: 'أستاذي: خطة اليوم', k: 'صفحة', x: '' }, { h: 'coach/time', t: 'تنظيم الوقت في الامتحان', k: 'صفحة', x: '' }, { h: 'exam', t: 'موضوع تجريبي بالوقت', k: 'صفحة', x: '' }, { h: 'account', t: 'حسابي', k: 'صفحة', x: '' }, ...FORMULAS.map((f) => ({ h: 'formulas', t: f.name, k: 'قانون', x: '' })), ...TERMS.map((t) => ({ h: 'glossary', t: t.ar, k: 'مصطلح', x: `${t.fr} ${t.en}` }))]
  const xs = (q ? all.filter((a) => norm(a.t + ' ' + a.x).includes(norm(q))) : all.slice(0, LESSONS.length)).slice(0, 9), pick = (h: string) => { close(); go(h) }
  return <dialog ref={ref} className="finder" onClose={close} onClick={(e) => e.target === ref.current && close()}><div><label className="srow"><Icon n="search" /><input id="finder" autoFocus placeholder="ابحث في الدروس والمخابر والقوانين" aria-label="بحث" value={q} onChange={(e) => { setQ(e.target.value); setK(0) }} onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setK(Math.min(xs.length - 1, k + 1)) } if (e.key === 'ArrowUp') { e.preventDefault(); setK(Math.max(0, k - 1)) } if (e.key === 'Enter' && xs[k]) pick(xs[k].h) }} /></label>
    {xs.map((a, i) => <button key={a.k + a.t} className={i === k ? 'on' : ''} onClick={() => pick(a.h)} onPointerMove={() => setK(i)}><b><Rich s={a.t} /></b><small dir="auto">{a.x}</small><em>{a.k}</em></button>)}{!xs.length && <p>لا نتائج لـ «{q}».</p>}</div></dialog>
}
export default function App() {
  const r = useRoute(), s = useStore(), a = useAccount(), side = useSide(), teacher = s.role === 'teacher', on = section(r), [find, setFind] = useState(false), main = useRef<HTMLElement>(null), first = useRef(true)
  const page = r.split('/')[0], at = r.split('/')[1]
  useEffect(() => {
    openTutor(null)
    if (first.current) first.current = false; else main.current?.focus({ preventScroll: true })
    const to = at?.startsWith('h-') && document.getElementById(at); if (!to) { scrollTo(0, 0); return }
    // وصول الخطوط يعيد توزيع الأوراق: نبقى على القسم المطلوب إلى أن يتحرك القارئ
    const o = new ResizeObserver(() => to.scrollIntoView()), stop = () => o.disconnect(), ev = ['wheel', 'touchstart', 'pointerdown', 'keydown'], t = setTimeout(stop, 4000)
    o.observe(main.current!); ev.forEach((e) => addEventListener(e, stop, { once: true, passive: true }))
    return () => { stop(); clearTimeout(t); ev.forEach((e) => removeEventListener(e, stop)) }
  }, [page])
  useEffect(() => { const f = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && (e.key === '/' || e.key === 'k')) { e.preventDefault(); setFind(true) } }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [])
  return <><header className="bar"><a className="brand" href="#home"><svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#0f6b6b" /><g fill="none" strokeWidth="4"><ellipse cx="32" cy="32" rx="19" ry="8" stroke="#d9ccf5" transform="rotate(-35 32 32)" /><ellipse cx="32" cy="32" rx="19" ry="8" stroke="#a9e0c9" transform="rotate(35 32 32)" /></g><circle cx="32" cy="32" r="5.5" fill="#f7baa9" /></svg>مجال</a>
    <nav className="nav" aria-label="الأقسام">{NAV.map(([h, l, i]) => (h === 'coach' && teacher ? ['class', 'أقسامي', 'users', h] : [h, l, i, h])).map(([h, l, i, k]) => <a key={k} href={`#${h}`} className={on === k ? 'on' : ''} aria-current={on === k ? 'page' : undefined}><Icon n={i} /><span>{l}</span></a>)}</nav>
    <button className="find" onClick={() => setFind(true)} aria-label="بحث"><Icon n="search" s={18} /><span>بحث</span></button><a className="st" href={s.seen ? '#account' : '#entry'} aria-label={s.seen ? 'حسابي' : 'دخول'}><Icon n="user" s={18} /><span>{!s.seen ? 'دخول' : s.name || STREAMS[s.stream].name}</span></a></header>
    <main ref={main} tabIndex={-1} className={r.startsWith('lab-') ? 'full' : ''}>{a.recovery ? <Recovery /> : <Page r={r} />}</main>
    {!r.startsWith('lab-') && <footer className="foot"><p>مجال: محتوى مكتوب للتطبيق، {SOURCE}. تحقق مع أستاذك من آخر تعديلات التدرج السنوي. {a.user ? 'تقدمك محفوظ في حسابك.' : 'يُحفظ تقدمك في هذا الجهاز فقط.'}</p></footer>}
    {side && <Drawer key={side} id={side} close={() => openTutor(null)} />}
    {find && <Finder close={() => setFind(false)} />}</>
}
