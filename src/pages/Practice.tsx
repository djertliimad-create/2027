import { use, useEffect, useState } from 'react'
import { STREAMS, UNITS, unit } from '../content/units'
import type { Exercise } from '../lib/blocks'
import { EXERCISES, core, exercise, forStream, theory, type ExMeta } from '../lib/catalog'
import { loadEx, loadParts } from '../lib/load'
import { CHECK, ORD, READ, budget, examReview, mins, mmss, noteTry, pace, phases, plural, review, spent, total } from '../lib/coach'
import { day, set, useStore, type Exam as E } from '../lib/store'
import { openTutor } from '../lib/tutor'
import { Blocks, Icon, Rich } from '../ui/bits'
import { Fab } from '../ui/Fab'
import { FreeBar, LockBtn } from '../ui/Gate'
import { Steps } from '../ui/Steps'
import { canOpen, explained, subscribed, useOpen } from '../lib/free'
import { ideasIn, teachHref } from '../lib/ideas'
import { go } from '../lib/route'
import { account } from '../lib/account'
import { bacOf, nameOf, placeIn, worth } from '../lib/papers'
import { ExGroups } from '../ui/ExList'

const n = (v: number) => String(+v.toFixed(2)).replace('.', ',')
/** شروط القائمة تبقى حين يفتح تمرينا ثم يرجع */
let kept = { u: 0, level: '', src: '', state: '', n: 30 }
export function Exercises() {
  const s = useStore(), [f, setF] = useState(kept), u = UNITS[f.u - 1]?.streams.includes(s.stream) ? f.u : 0, put = (x: Partial<typeof kept>, n = 30) => { kept = { ...f, ...x, n }; setF(kept) }
  const all = forStream(EXERCISES, s.stream), xs = all.filter((e) => { const m = s.marks[e.id]; return (!u || e.unit === u) && (!f.level || e.level === +f.level) && (!f.src || (f.src === 'bac') === !!placeIn(e.id)) && (!f.state || (f.state === 'new' ? !m && !s.ex[e.id] : f.state === 'again' ? !!m && m.m < 0.75 : !!m && m.m >= 0.75)) }), some = xs.slice(0, f.n)
  return <><header className="top"><h1>تمارين محلولة</h1><p>{plural(all.length, 'تمرين', 'تمرينان', 'تمارين')} لشعبتك: مواضيع بكالوريا بصياغة جديدة، ونماذج اختبارات، وتمارين أصلية. كل سؤال بنقطته. حاول أولا، أو حل بالوقت كما في الامتحان، ثم اكشف الحل وصحح لنفسك.</p><div className="acts"><a className="btn" href="#exam"><Icon n="clock" /> موضوع تجريبي كامل</a><a className="btn ghost" href="#bac"><Icon n="book" s={18} /> البكالوريات السابقة</a><a className="btn ghost" href="#teach"><Icon n="play" s={18} /> الأستاذ يشرح الصعبة</a></div></header><FreeBar />
    <div className="wrap"><div className="chips">{[{ n: 0, short: 'الكل' }, ...UNITS.filter((x) => x.streams.includes(s.stream))].map((x) => <button key={x.n} aria-pressed={u === x.n} className={u === x.n ? 'on' : ''} onClick={() => put({ u: x.n })}>{x.short}</button>)}</div>
      <div className="filters">{([['level', 'المستوى', [['', 'الكل'], ['1', 'سهل'], ['2', 'متوسط'], ['3', 'صعب']]], ['src', 'المصدر', [['', 'الكل'], ['bac', 'بكالوريا'], ['own', 'تمارين أخرى']]], ['state', 'عملي', [['', 'الكل'], ['new', 'لم أحلها'], ['again', 'للإعادة'], ['ok', 'متقنة']]]] as const).map(([k, l, os]) => <label key={k}><span>{l}</span><select value={f[k]} onChange={(e) => put({ [k]: e.target.value })}>{os.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>)}<p role="status">{xs.length ? plural(xs.length, 'تمرين', 'تمرينان', 'تمارين') : 'لا تمرين'}</p></div>
      {!xs.length && <div className="aside"><p>لا يوجد تمرين بهذه الشروط.</p><button className="btn sm" onClick={() => put({ level: '', src: '', state: '' })}>أزل الشروط</button></div>}
      {(u ? [u] : [...new Set(some.map((e) => e.unit))]).map((k) => <section key={k}>{!u && <h2>{unit(k).short}</h2>}<ExGroups xs={some.filter((e) => e.unit === k)} /></section>)}
      {some.length < xs.length && <button className="btn ghost more" onClick={() => put({}, f.n + 30)}>أظهر المزيد ({xs.length - some.length})</button>}<p className="credit">المواضيع والنماذج مأخوذة من ملفات الأساتذة بن ثابت مختار وفكراش إلياس ومحفوظ صابر وعبد القادر قزوري وخالد سعيدي ومدور سيف الدين وبلعمري براهيم ومرازقة العيد وقطار أحمد يسين ومكي يونس وزملائهم المذكورين مع كل تمرين. الصياغة والحلول والرسوم من إعداد التطبيق ولم يراجعها أصحابها.</p></div></>
}
/** ساعة تتحرك كل ثانية ما دام العمل جاريا */
function useTick(on: boolean) { const [, t] = useState(0); useEffect(() => { if (!on) return; const i = setInterval(() => t((v) => v + 1), 1000); return () => clearInterval(i) }, [on]) }
const Ask = ({ id }: { id: string }) => <button className="btn ghost sm" onClick={() => openTutor(id)}><Icon n="coach" s={18} /> اسأل الأستاذ</button>
interface Run { on: number; since: number; log: number[]; end?: number }
export function ExercisePage({ id }: { id: string }) {
  const s = useStore(), open = useOpen(`ex-${id}`), meta = exercise(id), e = meta && use(loadEx([id]))[0], [marks, setMarks] = useState<Record<string, number>>({}), [run, setRun] = useState<Run>(), going = !!run && !run.end, done = !!e && Object.keys(marks).length === e.steps.length
  useTick(going)
  const got = Object.values(marks).reduce((a, b) => a + b, 0), sec = run ? run.log.map((t, i) => t + (going && i === run.on ? (Date.now() - run.since) / 1000 : 0)) : [], time = sec.reduce((a, b) => a + b, 0)
  useEffect(() => { if (done && e) set((o) => ({ ex: { ...o.ex, [id]: 1 }, marks: { ...o.marks, [id]: { m: got / e.pts, d: day(), ...(run?.end && { t: Math.round(time) }) } } })) }, [done, got, id])
  if (!e) return <p className="aside">هذا التمرين غير موجود. <a href="#exercises">كل التمارين</a></p>
  use(loadParts([e.unit]))
  const u = unit(e.unit), same = ideasIn(id, e.unit), all = budget(e.pts, s.stream), last = s.marks[id]
  const to = (on: number) => setRun({ on, since: Date.now(), log: sec }), stop = () => { setRun({ ...run!, log: sec, end: Date.now() }); if (!canOpen(`ex-${id}`)) noteTry(`ex-${id}`); scrollTo(0, 0) }, left = going ? budget(e.steps[run.on].pts, s.stream) * 60 - sec[run.on] : 0
  return <article className="prose solo"><header style={{ background: u.color }}><a href="#exercises">التمارين · {u.short}</a><h1>{e.title}</h1><p>{n(e.pts)} نقاط · {mins(all)} في الامتحان{e.source && ` · ${e.source}`}</p></header>
    {going ? <div className={`exambar${left < 0 ? ' late' : ''}`}><b dir="ltr" role="timer">{left < 0 ? '+' : ''}{mmss(Math.abs(left))}</b><span>{left < 0 ? `انتهت حصة السؤال ${run.on + 1}. اترك فراغا وانتقل، ثم عد إليه.` : `بقي للسؤال ${run.on + 1} من ${mins(budget(e.steps[run.on].pts, s.stream))}`}<br />المجموع: <bdi dir="ltr">{mmss(time)}</bdi> من {mins(all)}</span>{run.on < e.steps.length - 1 && <button className="btn" onClick={() => to(run.on + 1)}>السؤال الموالي</button>}<button className={`btn${run.on < e.steps.length - 1 ? ' ghost' : ''}`} onClick={stop}>أنهيت</button></div>
      : <div className="acts">{!run && <button className="btn sm" onClick={() => { setMarks({}); setRun({ on: 0, since: Date.now(), log: e.steps.map(() => 0) }) }}><Icon n="clock" s={18} /> حل بالوقت</button>}{placeIn(id) && <a className="btn ghost sm" href={`#bac/${placeIn(id)!.p.key}`}><Icon n="book" s={17} /> الموضوع كاملا</a>}{explained(e) && (open ? <a className="btn ghost sm" href={`#teach/ex/${id}`}><Icon n="play" s={16} /> الأستاذ يشرح</a> : <LockBtn k={`ex-${id}`} t={e.title} label="الأستاذ يشرح" then={() => go(`teach/ex/${id}`)} />)}{e.sim && <a className="btn ghost sm" href={`#lab-${e.sim}`}><Icon n="cube" s={18} /> المخبر</a>}{last && !done && <span className="muted">آخر محاولة: {n(last.m * e.pts)} من {n(e.pts)}{last.t ? ` في ${mins(last.t / 60)}` : ''}</span>}</div>}
    {!going && <FreeBar />}
    {run?.end && <Result e={e} sec={run.log} marks={e.steps.map((_, i) => marks[`${id}:${i}`] ?? 0)} done={done} />}
    <Blocks bs={e.intro} />
    {going ? <ol className="steps timed">{e.steps.map((q, i) => <li key={i} className={i === run.on ? 'now' : ''}><p className="q"><Rich s={q.q} /> <em>{n(q.pts)} ن · {budget(q.pts, s.stream)} د</em></p>{i === run.on ? <p className="muted">أجب على ورقتك.</p> : <button className="btn ghost sm" onClick={() => to(i)}>{sec[i] ? <>عد إليه · <bdi dir="ltr">{mmss(sec[i])}</bdi></> : 'انتقل إليه'}</button>}</li>)}</ol>
      : <Steps key={run?.end} e={e} open={!!run?.end} marks={marks} mark={(k, v) => setMarks({ ...marks, [k]: v })} />}
    {!going && <div className="total" role="status"><b dir="ltr">{n(got)} / {n(e.pts)}</b><span>{done ? 'سُجّل التمرين ضمن المنجز.' : !open ? 'افتح الحل لتقيّم إجابتك ويُحسب مجموعك.' : run ? 'قارن ورقتك بالحل وقيّم كل سؤال ليُحسب مجموعك.' : 'قيّم كل سؤال بعد كشف حله ليُحسب مجموعك.'}</span></div>}
    {!going && same.length > 0 && <section className="inside np"><h2>في هذا التمرين أفكار تتكرر في البكالوريا</h2><ul>{same.map((x) => <li key={x.k}><a href={`#${teachHref(x.k)}`}><Icon n="bulb" s={18} /><span><Rich s={x.t.replace(/\*\*/g, '')} /><small>جاءت في {plural(x.refs!.length, 'تمرين', 'تمرينين', 'تمارين')}</small></span></a></li>)}</ul></section>}
    {!going && <Fab id={`ex-${id}`} />}</article>
}
/** وقت كل سؤال أمام حصته، ثم نصيحة واحدة أو اثنتان للمرة القادمة */
function Result({ e, sec, marks, done }: { e: Exercise; sec: number[]; marks: number[]; done: boolean }) {
  const s = useStore(), open = useOpen(`ex-${e.id}`)
  return <section className="result"><h2>وقتك</h2><Times rows={e.steps.map((q, i) => ({ k: `السؤال ${i + 1}`, t: sec[i], b: budget(q.pts, s.stream) * 60 }))} />{done ? <ul>{review(e, sec, marks, s.stream).map((x) => <li key={x}>{x}</li>)}</ul> : <p className="muted">{open ? 'صحح كل الأسئلة أسفله لتظهر نصائحك.' : 'افتح الحل أسفله لتصحح ورقتك وتظهر نصائحك.'}</p>}</section>
}
export function Times({ rows }: { rows: { k: string; t: number; b: number }[] }) {
  const max = Math.max(...rows.flatMap((r) => [r.t, r.b]), 1)
  return <ul className="times">{rows.map((r) => <li key={r.k}><span>{r.k}</span><i className={r.t > r.b ? 'over' : ''} role="img" aria-label={`${mins(r.t / 60)} من ${mins(r.b / 60)}`}><u style={{ width: `${(100 * r.t) / max}%` }} /><s style={{ insetInlineStart: `${(100 * r.b) / max}%` }} /></i>{max >= 3600 ? <bdi>{Math.round(r.t / 60)} من {Math.round(r.b / 60)} د</bdi> : <bdi dir="ltr">{mmss(r.t)} / {mmss(r.b)}</bdi>}</li>)}<li className="tkey">الخط العمودي هو الحصة حسب النقاط.</li></ul>
}
/** كيمياء + فيزياء + ثالث من وحدة مختلفة. نختار الوحدة أولا حتى لا تطغى الوحدة الأكثر تمارين. */
export const pickPaper = (xs: ExMeta[], rnd = Math.random) => {
  const r = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)], all = [...new Set(xs.map((e) => e.unit))], of = (k: string) => r(all.filter((u) => unit(u).kind === k)), a = of('كيمياء'), b = of('فيزياء')
  return [a, b, r(all.filter((u) => u !== a && u !== b))].map((u) => r(xs.filter((e) => e.unit === u)).id)
}
const Paper = ({ ids, title }: { ids: string[]; title: (i: number) => string }) => <>{use(loadEx(ids)).map((e, i) => { const id = e.id; return <article key={id} className="prose solo"><h2>{title(i)}: {e.title} <em>{unit(e.unit).short}</em></h2><Blocks bs={e.intro} /><ol className="steps">{e.steps.map((q, j) => <li key={j}><p className="q"><Rich s={q.q} /></p></li>)}</ol></article> })}</>
export function ExamPage() {
  const s = useStore(), x = s.exam, dur = (x ? STREAMS[x.stream] : STREAMS[s.stream]).hours * 3600e3, left = x ? x.start + dur - Date.now() : 0, st = STREAMS[s.stream]
  useTick(!!x && !x.end)
  const es = x ? use(loadEx(x.ids)) : [], of = es.map((e) => (x?.bac && worth(e.id)) || e.pts), raw = of.reduce((a, b) => a + b, 0) || 1, pts = of.map((v) => (20 * v) / raw), all = es.reduce((a, e) => a + e.steps.length, 0), marked = Object.keys(x?.marks ?? {}).length, got = es.map((e) => e.steps.reduce((a, _, j) => a + (x?.marks[`${e.id}:${j}`] ?? 0), 0) / e.pts), tot = got.reduce((a, v, i) => a + v * pts[i], 0)
  const up = (q: Partial<E>) => x && set({ exam: { ...x, ...q } }), log = () => spent(x!), to = (on?: number) => up({ on, since: on === undefined ? undefined : Date.now(), log: log() })
  // انتهاء الوقت يُحسب من ساعة البداية، حتى لو فُتحت الصفحة بعده
  const finish = () => { const end = Math.min(Date.now(), x!.start + dur); up({ end, log: spent({ ...x!, end }), on: undefined, since: undefined }); if (!subscribed(s, account())) noteTry('exam'); scrollTo(0, 0) }
  useEffect(() => { if (x && !x.end && left <= 0) x.alt ? set({ exam: undefined }) : finish() }, [x, left <= 0])
  useEffect(() => { if (x?.end && all && marked === all) set((o) => ({ exams: [...o.exams.filter((e) => e.s !== x.start), { d: day(new Date(x.end!)), m: tot, t: (x.end! - x.start) / 6e4, s: x.start }], ex: { ...o.ex, ...Object.fromEntries(es.map((e) => [e.id, 1 as const])) }, marks: { ...o.marks, ...Object.fromEntries(es.map((e, i) => [e.id, { m: e.steps.reduce((a, _, j) => a + (x.marks[`${e.id}:${j}`] ?? 0), 0) / e.pts, d: day(new Date(x.end!)), ...(x.log?.[i] && { t: Math.round(x.log[i]) }) }])) } })) }, [marked === all, tot])
  const begin = (two: boolean) => { const pool = core(forStream(EXERCISES, s.stream)).filter((e) => !theory(e)), a = pickPaper(pool), b = pickPaper(pool.filter((e) => !a.includes(e.id))); set({ exam: { ids: a, stream: s.stream, start: Date.now(), marks: {}, ...(two && { alt: b }) } }) }
  if (!x) return <><header className="top"><h1>موضوع تجريبي</h1><p>ثلاثة تمارين تُختار عشوائيا من برنامج {st.name}، مجموعها 20 نقطة. المدة {st.hours === 3.5 ? '3 ساعات و30 دقيقة' : '4 ساعات و30 دقيقة'}، والمعامل {st.coef}.</p></header><FreeBar />
    <div className="wrap rules"><ol><li>حضّر أوراقك وآلة حاسبة غير قابلة للبرمجة.</li><li>المؤقت يستمر حتى لو أغلقت الصفحة، كما في القاعة.</li><li>اضغط على اسم التمرين عندما تبدأ به: ترى حصته من الوقت، وفي النهاية أين ضاع وقتك.</li><li>لا تظهر الحلول إلا بعد إنهاء الموضوع، ثم تصحح لنفسك سؤالا بسؤال.</li></ol><div className="acts"><button className="btn" onClick={() => begin(true)}>موضوعان أختار واحدا، كما في البكالوريا</button><button className="btn ghost" onClick={() => begin(false)}>موضوع واحد مباشرة</button><a className="btn ghost" href="#bac">موضوع رسمي من بكالوريا سابقة</a><a className="btn ghost" href="#coach/time">كيف أوزع وقتي؟</a></div></div></>
  const sec = Math.max(0, Math.floor(left / 1000)), clock = <b dir="ltr" role="timer">{Math.floor(sec / 3600)}:{mmss(sec % 3600)}</b>
  if (x.alt) return <div className="exam"><div className="exambar">{clock}<span>اقرأ الموضوعين كاملين ثم اختر. لك {READ} دقيقة لهذا.</span><button className="btn" onClick={() => up({ alt: undefined })}>أختار الأول</button><button className="btn" onClick={() => up({ ids: x.alt, alt: undefined })}>أختار الثاني</button></div>
    <h2 className="pname">الموضوع الأول</h2><Paper ids={x.ids} title={(i) => `التمرين ${ORD[i]}`} /><h2 className="pname">الموضوع الثاني</h2><Paper ids={x.alt} title={(i) => `التمرين ${ORD[i]}`} /></div>
  const p = pace(x, pts), real = bacOf(x.bac), ps = phases(pts, x.stream), sp = spent(x)
  return <div className="exam"><div className={`exambar${!x.end && p.late ? ' late' : ''}`}>{x.end ? <><b dir="ltr">{n(tot)} / 20</b><span>{marked} من {all} سؤالا مصححا</span><button className="btn" onClick={() => set({ exam: undefined })}>موضوع جديد</button></> : <>{clock}<span aria-live="polite">{p.text}</span><button className="btn ghost" onClick={finish}>أنهِ وصحّح</button>
    <div className="now" role="group" aria-label="التمرين الذي أعمل فيه الآن">{es.map((e, i) => <button key={e.id} aria-pressed={x.on === i} className={x.on === i ? 'on' : ''} onClick={() => { to(x.on === i ? undefined : i); document.getElementById(`t-${i}`)?.scrollIntoView() }}>التمرين {ORD[i]}<small>{Math.floor(sp[i] / 60)} من {ps[i + 1].min} د</small></button>)}</div></>}</div>
    {real && <p className="aside np"><b>{nameOf(real)}.</b> الأسئلة بصياغة التطبيق ونقاط كل تمرين كما في الموضوع الرسمي. <a href={`#bac/${real.key}`}>صفحة هذا الموضوع</a></p>}
    {x.end && <FreeBar />}
    {x.end && <section className="result prose solo"><h2>كيف وزعت وقتك</h2><Times rows={es.map((_, i) => ({ k: `التمرين ${ORD[i]}`, t: sp[i], b: ps[i + 1].min * 60 }))} /><ul>{examReview(x, pts).map((t) => <li key={t}>{t}</li>)}</ul><p className="muted">الحصص محسوبة من {mins(total(x.stream))}: {READ} للقراءة و{CHECK} للمراجعة، والباقي حسب النقاط.</p></section>}
    {es.map((e, i) => <article key={e.id} id={`t-${i}`} className="prose solo"><h2>التمرين {ORD[i]}: {e.title} <em>{n(pts[i])} ن</em></h2>{x.end && <Ask id={`ex-${e.id}`} />}<Blocks bs={e.intro} />{x.end ? <Steps e={e} open marks={x.marks} mark={(k, v) => up({ marks: { ...x.marks, [k]: v } })} /> : <ol className="steps">{e.steps.map((q, j) => <li key={j}><p className="q"><Rich s={q.q} /> <em>{Math.max(1, Math.round(((q.pts * pts[i]) / e.pts) * ((total(x.stream) - READ - CHECK) / 20)))} د</em></p></li>)}</ol>}</article>)}</div>
}
