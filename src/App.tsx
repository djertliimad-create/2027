import { Component, Suspense, lazy, useDeferredValue, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { SOURCE, STREAMS } from './content/units'
import { PARTS, type Part } from './lib/catalog'
import { seenEnd, useAccount } from './lib/account'
import { useSub } from './lib/free'
import { comeBack, useRoute } from './lib/route'
import { useStore } from './lib/store'
import { openTutor, useSide } from './lib/tutor'
import { AccountPage, Entry, Recovery } from './pages/Account'
import Home from './pages/Home'
import { Units } from './pages/Units'
import { Icon } from './ui/bits'
import { Paywall } from './ui/Gate'

/** كل صفحة في ملفها، تُحمّل عند فتحها: الصفحة الأولى لا تنتظر الدروس والحلول والرسوم */
const page = <P,>(f: () => Promise<ComponentType<P>>) => lazy(async () => ({ default: (await f()) as ComponentType<any> })) as unknown as ComponentType<P>
const unitFile = () => import('./pages/Unit'), exFile = () => import('./pages/Practice')
const UnitPage = page(() => unitFile().then((m) => m.UnitPage)), LessonPage = page(() => unitFile().then((m) => m.LessonPage)), IndexPage = page(() => import('./pages/Index').then((m) => m.IndexPage))
const Exercises = page(() => exFile().then((m) => m.Exercises)), ExercisePage = page(() => exFile().then((m) => m.ExercisePage)), ExamPage = page(() => exFile().then((m) => m.ExamPage)), BacPage = page(() => import('./pages/Bac').then((m) => m.default)), TeachPage = page(() => import('./pages/Teach').then((m) => m.default))
const Labs = page(() => import('./pages/Labs').then((m) => m.Labs)), LabPage = page(() => import('./pages/LabPage').then((m) => m.default)), VideosPage = page(() => import('./pages/Videos').then((m) => m.default)), LookPage = page(() => import('./pages/Look').then((m) => m.default)), ProfsPage = page(() => import('./pages/Profs').then((m) => m.default)), LivePage = page(() => import('./pages/Live').then((m) => m.default)), PrintPage = page(() => import('./pages/Print').then((m) => m.PrintPage))
const Cards = page(() => import('./pages/Review').then((m) => m.Cards)), Formulas = page(() => import('./pages/Review').then((m) => m.Formulas)), Glossary = page(() => import('./pages/Review').then((m) => m.Glossary)), ToolsPage = page(() => import('./pages/Tools').then((m) => m.ToolsPage)), SearchPage = page(() => import('./pages/Search').then((m) => m.SearchPage))
const ErrorsPage = page(() => import('./pages/Errors').then((m) => m.ErrorsPage)), MixPage = page(() => import('./pages/Errors').then((m) => m.MixPage))
const CoachPage = page(() => import('./pages/Coach').then((m) => m.CoachPage)), ClassPage = page(() => import('./pages/Class').then((m) => m.ClassPage)), SubscribePage = page(() => import('./pages/Subscribe').then((m) => m.SubscribePage)), AdminPage = page(() => import('./pages/Subscribe').then((m) => m.AdminPage))
const MakerPage = page(() => import('./pages/Maker').then((m) => m.MakerPage)), MakerEdit = page(() => import('./pages/MakerEdit').then((m) => m.MakerEdit)), MakerGuide = page(() => import('./pages/MakerGuide').then((m) => m.MakerGuide)), BuildPage = page(() => import('./pages/Build').then((m) => m.BuildPage)), SimPage = page(() => import('./pages/Build').then((m) => m.SimPage)), PrepPage = page(() => import('./pages/Prep').then((m) => m.PrepPage))
const Finder = page(() => import('./ui/Finder').then((m) => m.Finder)), Drawer = page(() => import('./ui/Chat').then((m) => m.Drawer))
const Wait = () => <p className="vwait" role="status">لحظة…</p>
/** ملف لم يصل: انقطع الاتصال، أو صدرت نسخة جديدة والصفحة مفتوحة */
class Guard extends Component<{ children: ReactNode; at: string; close?: () => void }, { bad?: boolean }> {
  state: { bad?: boolean } = {}
  static getDerivedStateFromError = () => ({ bad: true })
  componentDidUpdate(p: { at: string }) { if (this.state.bad && p.at !== this.props.at) this.setState({ bad: false }) }
  render() { return !this.state.bad ? this.props.children : <div className="aside" role="alert"><p>تعذر فتح هذا الجزء. تحقق من الاتصال بالإنترنت ثم أعد المحاولة.</p><div className="acts"><button className="btn sm" onClick={() => location.reload()}>أعد المحاولة</button>{this.props.close && <button className="btn ghost sm" onClick={this.props.close}>إغلاق</button>}</div></div> }
}
const NAV = [['home', 'الرئيسية', 'home'], ['units', 'الدروس', 'book'], ['lab', 'المخبر', 'lab'], ['exercises', 'التمارين', 'pen'], ['review', 'المراجعة', 'cards'], ['coach', 'أستاذي', 'coach']] as const
const section = (r: string) => (/^(unit|lesson|index|videos|profs|live)/.test(r) ? 'units' : r.startsWith('lab') ? 'lab' : /^(ex|teach|bac)/.test(r) ? 'exercises' : /^(review|errors|mix|formulas|glossary|tools)/.test(r) ? 'review' : /^(coach|class|maker|build|sim|prep)/.test(r) ? 'coach' : r === 'home' ? 'home' : '')
const plainQuery = (x = '') => { try { return decodeURIComponent(x) } catch { return x } }
function Page({ r }: { r: string }) {
  const [id, sub] = r.slice(r.indexOf('-') + 1).split('/'), [p, x, y, z] = r.split('/'), s = useStore()
  if (r === 'units') return <Units />
  if (/^unit-[1-7](\/|$)/.test(r)) return <UnitPage key={id} n={+id} part={PARTS.find(([k]) => k === sub)?.[0] ?? ('lesson' satisfies Part)} />
  if (r === 'videos') return <VideosPage />
  if (p === 'profs') return <ProfsPage at={x} />
  if (p === 'look') return <LookPage />
  if (p === 'live') return <LivePage id={x} code={y && plainQuery(y)} />
  if (/^print-[1-7](\/|$)/.test(r)) return <PrintPage key={r} n={+id} doc={sub} />
  if (r === 'index') return <IndexPage />
  if (r.startsWith('lesson-')) return <LessonPage key={id} id={id} />
  if (r === 'lab') return <Labs />
  if (r.startsWith('lab-')) return <LabPage id={id} />
  if (r === 'exercises') return <Exercises />
  if (r.startsWith('ex-')) return <ExercisePage key={id} id={id} />
  if (r === 'exam') return <ExamPage />
  if (r === 'review') return <Cards />
  if (r === 'errors') return <ErrorsPage />
  if (r === 'mix') return <MixPage />
  if (p === 'formulas') return <Formulas at={x} />
  if (p === 'glossary') return <Glossary />
  if (p === 'search') return <SearchPage q={plainQuery(x)} />
  if (p === 'tools') return <ToolsPage tab={x} />
  if (p === 'maker') return x === 'guide' ? <MakerGuide /> : x === 'edit' ? <MakerEdit /> : <MakerPage />
  if (p === 'build') return <BuildPage id={x} sub={y} />
  if (p === 'sim') return <SimPage code={x ?? ''} />
  if (p === 'prep') return <PrepPage id={x} />
  if (p === 'teach') return <TeachPage kind={x} a={y} b={z} />
  if (p === 'bac') return <BacPage at={x} />
  if (p === 'coach') return <CoachPage tab={x} id={y} />
  if (p === 'class') return <ClassPage id={x} />
  if (p === 'account') return <AccountPage />
  if (p === 'subscribe') return <SubscribePage />
  if (p === 'admin') return <AdminPage />
  if (p === 'entry' || !s.seen) return <Entry mode={x} />
  return <Home />
}
/** بعد ظهور الصفحة فعلا، لا بعد طلبها: يبدأ من أعلاها أو من القسم المطلوب */
function Arrive({ page, at, main }: { page: string; at?: string; main: React.RefObject<HTMLElement | null> }) {
  const first = useRef(true), was = useRef(page)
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
  return null
}
export default function App() {
  // تبقى الصفحة الحالية ظاهرة حتى تجهز الموالية
  const now = useRoute(), r = useDeferredValue(now), s = useStore(), a = useAccount(), side = useSide(), sub = useSub(), teacher = s.role === 'teacher', on = section(now), [find, setFind] = useState(false), main = useRef<HTMLElement>(null)
  // في هذه الأدوات كل عنوان فرعي صفحة كاملة: نبدأ من أعلاها
  const page = /^(maker|build|prep|teach|bac|profs|live)\//.test(r) ? r : r.split('/')[0], at = r.split('/').slice(1).find((x) => /^[hft]-/.test(x))
  // الدروس والتمارين أكثر ما يُفتح بعد الرئيسية: نجهز ملفيها حين يهدأ الجهاز
  useEffect(() => { const t = setTimeout(() => { unitFile().catch(() => {}); exFile().catch(() => {}) }, 2500); return () => clearTimeout(t) }, [])
  useEffect(() => { const f = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && (e.key === '/' || e.key === 'k')) { e.preventDefault(); setFind(true) } }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [])
  return <>{now !== r && <i className="going" role="progressbar" aria-label="جار فتح الصفحة" />}<header className="bar"><a className="brand" href="#home"><svg viewBox="0 0 64 64" width="30" height="30" aria-hidden="true"><rect width="64" height="64" rx="14" fill="var(--logo,#0f6b6b)" /><g fill="none" strokeWidth="4"><ellipse cx="32" cy="32" rx="19" ry="8" stroke="#d9ccf5" transform="rotate(-35 32 32)" /><ellipse cx="32" cy="32" rx="19" ry="8" stroke="#a9e0c9" transform="rotate(35 32 32)" /></g><circle cx="32" cy="32" r="5.5" fill="#f7baa9" /></svg>المسار الصحيح</a>
    <nav className="nav" aria-label="الأقسام">{NAV.map(([h, l, i]) => (h === 'coach' && teacher ? ['class', 'أقسامي', 'users', h] : [h, l, i, h])).map(([h, l, i, k]) => <a key={k} href={`#${h}`} className={on === k ? 'on' : ''} aria-current={on === k ? 'page' : undefined}><Icon n={i} /><span>{l}</span></a>)}</nav>
    <button className="find" onClick={() => setFind(true)} aria-label="بحث"><Icon n="search" s={18} /><span>بحث</span></button><a className="st pal" href="#look" aria-label="تصميم التطبيق" title="تصميم التطبيق"><Icon n="palette" s={20} /></a>{!sub && <a className="buy" href="#subscribe"><Icon n="card" s={18} /><span>اشترك</span></a>}<a className="st" href={s.seen ? '#account' : '#entry'} aria-label={s.seen ? 'حسابي' : 'دخول'}><Icon n="user" s={18} /><span>{!s.seen ? 'دخول' : s.name || STREAMS[s.stream].name}</span></a></header>
    <main ref={main} tabIndex={-1} className={r.startsWith('lab-') ? 'full' : ''}>{a.ended && !r.startsWith('entry') && <div className="ended np" role="status"><Icon n="lock" s={20} /><p><b>خرج حسابك من هذا الجهاز.</b> يبقى الحساب مفتوحا في {a.cfg.dev === 2 ? 'جهازين معا' : 'عدد محدود من الأجهزة'}، أو انتهت مدة الدخول. تقدمك محفوظ.</p><a className="btn sm" href="#entry" onClick={() => comeBack(now)}>ادخل من جديد</a><button className="lnk" onClick={seenEnd}>لاحقا</button></div>}<Guard at={r}><Suspense fallback={<Wait />}>{a.recovery ? <Recovery /> : <Page r={r} />}<Arrive page={page} at={at} main={main} /></Suspense></Guard></main>
    {!r.startsWith('lab-') && <footer className="foot"><p>المسار الصحيح: محتوى مكتوب للتطبيق، {SOURCE}. تحقق مع أستاذك من آخر تعديلات التدرج السنوي. {a.user ? 'تقدمك محفوظ في حسابك.' : 'يُحفظ تقدمك في هذا الجهاز فقط.'}</p></footer>}
    {side && <Guard key={side} at={side} close={() => openTutor(null)}><Suspense fallback={null}><Drawer id={side} close={() => openTutor(null)} /></Suspense></Guard>}
    {find && <Guard at="find" close={() => setFind(false)}><Suspense fallback={null}><Finder close={() => setFind(false)} /></Suspense></Guard>}
    <Paywall /></>
}
