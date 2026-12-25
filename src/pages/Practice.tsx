import { useEffect, useState } from 'react'
import { STREAMS, UNITS, unit } from '../content/units'
import { EXERCISES, core, forStream, type Exercise } from '../lib/content'
import { set, useStore, type Exam as E } from '../lib/store'
import { Blocks, Icon, Rich } from '../ui/bits'
import { ExGroups } from './Units'

const n = (v: number) => String(+v.toFixed(2)).replace('.', ',')
export function Exercises() {
  const s = useStore(), [u, setU] = useState(0), xs = forStream(EXERCISES, s.stream).filter((e) => !u || e.unit === u)
  return <><header className="top"><h1>تمارين محلولة</h1><p>{EXERCISES.length} تمرينا: مواضيع بكالوريا بصياغة جديدة، ونماذج اختبارات، وتمارين أصلية. كل سؤال بنقطته. حاول أولا، ثم اكشف الحل وصحح لنفسك.</p><p className="credit">المواضيع والنماذج مأخوذة من ملفات الأساتذة بن ثابت مختار وفكراش إلياس ومحفوظ صابر وعبد القادر قزوري وخالد سعيدي ومدور سيف الدين وبلعمري براهيم ومرازقة العيد وقطار أحمد يسين ومكي يونس وزملائهم المذكورين مع كل تمرين. الصياغة والحلول والرسوم من إعداد التطبيق ولم يراجعها أصحابها.</p><a className="btn" href="#exam"><Icon n="clock" /> موضوع تجريبي كامل</a></header>
    <div className="wrap"><div className="chips">{[{ n: 0, short: 'الكل' }, ...UNITS.filter((x) => x.streams.includes(s.stream))].map((x) => <button key={x.n} className={u === x.n ? 'on' : ''} onClick={() => setU(x.n)}>{x.short}</button>)}</div>{(u ? [u] : [...new Set(xs.map((e) => e.unit))]).map((k) => <section key={k}>{!u && <h2>{unit(k).short}</h2>}<ExGroups xs={xs.filter((e) => e.unit === k)} /></section>)}</div></>
}
function Steps({ e, open, marks, mark }: { e: Exercise; open: boolean; marks: Record<string, number>; mark: (k: string, v: number) => void }) {
  const [show, setShow] = useState<Record<number, boolean>>({})
  return <ol className="steps">{e.steps.map((q, i) => { const k = `${e.id}:${i}`, vis = open || show[i]; return <li key={i}><p className="q"><Rich s={q.q} /> <em>{n(q.pts)} ن</em></p>
    {!vis && !open && <button className="btn ghost sm" onClick={() => setShow({ ...show, [i]: true })}>اكشف الحل</button>}
    {vis && <div className="sol"><Blocks bs={q.a} /><div className="grade" role="group" aria-label="قيّم إجابتك"><span>إجابتي:</span>{([['كاملة', 1], ['جزئية', 0.5], ['خاطئة', 0]] as const).map(([l, f]) => <button key={l} aria-pressed={marks[k] === q.pts * f} className={marks[k] === q.pts * f ? 'on' : ''} onClick={() => mark(k, q.pts * f)}>{l}</button>)}</div></div>}</li> })}</ol>
}
export function ExercisePage({ id }: { id: string }) {
  const e = EXERCISES.find((x) => x.id === id), [marks, setMarks] = useState<Record<string, number>>({}), done = e && Object.keys(marks).length === e.steps.length
  useEffect(() => { if (done) set((o) => ({ ex: { ...o.ex, [id]: 1 } })) }, [done, id])
  if (!e) return <p className="aside">هذا التمرين غير موجود. <a href="#exercises">كل التمارين</a></p>
  const u = unit(e.unit), tot = Object.values(marks).reduce((a, b) => a + b, 0)
  return <article className="prose solo"><header style={{ background: u.color }}><a href="#exercises">التمارين · {u.short}</a><h1>{e.title}</h1><p>{n(e.pts)} نقاط{e.source && ` · ${e.source}`}</p></header>
    <Blocks bs={e.intro} />{e.sim && <p><a className="btn ghost sm" href={`#lab-${e.sim}`}><Icon n="cube" s={18} /> شاهد الظاهرة في المخبر</a></p>}<Steps e={e} open={false} marks={marks} mark={(k, v) => setMarks({ ...marks, [k]: v })} />
    <div className="total" role="status"><b dir="ltr">{n(tot)} / {n(e.pts)}</b><span>{done ? 'سُجّل التمرين ضمن المنجز.' : 'قيّم كل سؤال بعد كشف حله ليُحسب مجموعك.'}</span></div></article>
}
/** كيمياء + فيزياء + ثالث من وحدة مختلفة. نختار الوحدة أولا حتى لا تطغى الوحدة الأكثر تمارين. */
export const pickPaper = (xs: Exercise[], rnd = Math.random) => {
  const r = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)], all = [...new Set(xs.map((e) => e.unit))], of = (k: string) => r(all.filter((u) => unit(u).kind === k)), a = of('كيمياء'), b = of('فيزياء')
  return [a, b, r(all.filter((u) => u !== a && u !== b))].map((u) => r(xs.filter((e) => e.unit === u)).id)
}
export function ExamPage() {
  const s = useStore(), x = s.exam, [, tick] = useState(0), dur = (x ? STREAMS[x.stream] : STREAMS[s.stream]).hours * 3600e3, left = x ? x.start + dur - Date.now() : 0
  useEffect(() => { if (!x || x.end) return; const i = setInterval(() => tick((v) => v + 1), 1000); return () => clearInterval(i) }, [x])
  useEffect(() => { if (x && !x.end && left <= 0) set({ exam: { ...x, end: Date.now() } }) }, [x, left])
  const st = STREAMS[s.stream]
  if (!x) return <><header className="top"><h1>موضوع تجريبي</h1><p>ثلاثة تمارين تُختار عشوائيا من برنامج {st.name}، مجموعها 20 نقطة. المدة {st.hours === 3.5 ? '3 ساعات و30 دقيقة' : '4 ساعات و30 دقيقة'}، والمعامل {st.coef}.</p></header>
    <div className="wrap rules"><ol><li>حضّر أوراقك وآلة حاسبة غير قابلة للبرمجة.</li><li>المؤقت يستمر حتى لو أغلقت الصفحة، كما في القاعة.</li><li>لا تظهر الحلول إلا بعد إنهاء الموضوع، ثم تصحح لنفسك سؤالا بسؤال.</li></ol><button className="btn" onClick={() => set({ exam: { ids: pickPaper(core(forStream(EXERCISES, s.stream))), stream: s.stream, start: Date.now(), marks: {} } })}>ابدأ الموضوع الآن</button></div></>
  const es = x.ids.map((i) => EXERCISES.find((e) => e.id === i)!).filter(Boolean), raw = es.reduce((a, e) => a + e.pts, 0), tot = (20 * Object.values(x.marks).reduce((a, b) => a + b, 0)) / raw, sec = Math.max(0, Math.floor(left / 1000)), p2 = (v: number) => String(v).padStart(2, '0')
  const all = es.reduce((a, e) => a + e.steps.length, 0), up = (q: Partial<E>) => set({ exam: { ...x, ...q } })
  return <div className="exam"><div className="exambar">{x.end ? <><b dir="ltr">{n(tot)} / 20</b><span>{Object.keys(x.marks).length} من {all} سؤالا مصححا</span><button className="btn" onClick={() => set({ exam: undefined })}>موضوع جديد</button></> : <><b dir="ltr" role="timer">{Math.floor(sec / 3600)}:{p2(Math.floor(sec / 60) % 60)}:{p2(sec % 60)}</b><span>الوقت المتبقي</span><button className="btn" onClick={() => up({ end: Date.now() })}>أنهِ وصحّح</button></>}</div>
    {es.map((e, i) => <article key={e.id} className="prose solo"><h2>التمرين {['الأول', 'الثاني', 'الثالث'][i]}: {e.title} <em>{n((20 * e.pts) / raw)} ن</em></h2><Blocks bs={e.intro} />{x.end ? <Steps e={e} open marks={x.marks} mark={(k, v) => up({ marks: { ...x.marks, [k]: v } })} /> : <ol className="steps">{e.steps.map((q, j) => <li key={j}><p className="q"><Rich s={q.q} /></p></li>)}</ol>}</article>)}</div>
}
