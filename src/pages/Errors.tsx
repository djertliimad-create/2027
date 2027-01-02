/** كراس الأخطاء: كل سؤال أخطأ فيه التلميذ يعود إليه حتى يصححه. ومعه التدريب المختلط بين الوحدات */
import { use, useMemo, useState } from 'react'
import { UNITS, unit } from '../content/units'
import { keyed, type Keyed } from '../lib/blocks'
import { exercise, lesson } from '../lib/catalog'
import { dueErrs, levels, pickMix, plural } from '../lib/coach'
import { useOpen } from '../lib/free'
import { ideasIn, teachHref } from '../lib/ideas'
import { loadEx, loadParts, loadQuiz } from '../lib/load'
import { asks } from '../lib/result'
import { FIXED, answered, day, studied, useStore, type Err } from '../lib/store'
import { Blocks, Icon, Rich } from '../ui/bits'
import { LockBtn } from '../ui/Gate'
import { Ask } from '../ui/Quiz'
import { Because, Sol, Try, WHY } from '../ui/Steps'
import { Tabs } from './Review'

interface Ref { k: string; ex: boolean; id: string; i: number; unit: number; title: string }
const ref = (k: string): Ref | undefined => { const m = /^(ex|q)-(.+):(\d+)$/.exec(k), x = m && (m[1] === 'ex' ? exercise(m[2]) : lesson(m[2])); return x ? { k, ex: m![1] === 'ex', id: m![2], i: +m![3], unit: x.unit, title: x.title } : undefined }
const errors = (n: number) => plural(n, 'خطأ', 'خطآن', 'أخطاء')

export function ErrorsPage() {
  const s = useStore(), all = Object.entries(s.errs ?? {}).flatMap(([k, e]) => { const r = ref(k); return r ? [{ ...r, e }] : [] }), open = all.filter((x) => x.e.b < FIXED), fixed = all.length - open.length, due = dueErrs(s).filter(ref), [run, setRun] = useState<string[] | null>(null)
  if (run) return <><header className="top"><h1>كراس الأخطاء</h1></header><div className="wrap"><Redo keys={run} end={() => { setRun(null); scrollTo(0, 0) }} /></div></>
  return <><header className="top"><h1>المراجعة</h1><Tabs on="errors" /></header><div className="wrap ebook">
    {!all.length ? <section className="pane"><h2>كراسك فارغ</h2><p>كل سؤال تخطئ فيه يُسجل هنا وحده: في الاختبارات القصيرة، وفي التمارين حين تقيّم إجابتك «جزئية» أو «خاطئة». يعود إليك بعد يوم، ثم بعد 3 أيام، ثم بعد أسبوع، حتى تصيب فيه 3 مرات.</p><div className="acts"><a className="btn" href="#mix">تدريب مختلط</a><a className="btn ghost" href="#exercises">التمارين</a></div></section>
      : <><section className="pane"><h2>{due.length ? `${errors(due.length)} للإعادة اليوم` : 'لا شيء للإعادة اليوم'}</h2><p>{due.length ? 'أعد كل سؤال من جديد على ورقتك قبل أن تنظر إلى الجواب.' : `بقي في كراسك ${errors(open.length)}، ويعود كل واحد في يومه.`}{fixed > 0 && ` صححت نهائيا ${errors(fixed)}.`}</p><div className="acts">{due.length > 0 && <button className="btn" onClick={() => { setRun(due); scrollTo(0, 0) }}>ابدأ الإعادة</button>}{!due.length && open.length > 0 && <button className="btn ghost" onClick={() => { setRun(open.map((x) => x.k)); scrollTo(0, 0) }}>أعدها الآن رغم ذلك</button>}<a className="btn ghost" href="#mix">تدريب مختلط</a></div></section>
        <Causes es={open.map((x) => x.e)} />
        <Repeated ids={[...new Set(open.filter((x) => x.ex).map((x) => x.id))]} />
        {open.length > 0 && <section><h2>ما بقي للتصحيح</h2>{UNITS.map((u) => { const xs = open.filter((x) => x.unit === u.n).sort((a, b) => (a.e.due < b.e.due ? -1 : 1)); return xs.length > 0 && <section key={u.n} className="exgroup"><h3>{u.short}</h3><div className="rows">{xs.map((x) => <a key={x.k} className="row" href={x.ex ? `#ex-${x.id}` : `#lesson-${x.id}/h-quiz`}><i className="dot" style={{ background: u.color }} /><span><b>{x.title}</b><small>{x.ex ? `تمرين، السؤال ${x.i + 1}` : 'اختبار الدرس'}{x.e.w !== undefined && ` · ${WHY[x.e.w]?.[0] ?? ''}`} · {x.e.due <= day() ? 'للإعادة اليوم' : `يعود ${x.e.due.split('-').reverse().slice(0, 2).map(Number).join('/')}`}</small></span><em className="tries" role="img" aria-label={`أصبت فيه ${x.e.b} من ${FIXED}`}>{Array.from({ length: FIXED }, (_, i) => <i key={i} className={i < x.e.b ? 'on' : ''} />)}</em></a>)}</div></section> })}</section>}</>}
  </div></>
}
/** لماذا يخطئ غالبا، ونصيحة واحدة للسبب الأول */
function Causes({ es }: { es: Err[] }) {
  const by = WHY.map((w, i) => ({ w, n: es.filter((e) => e.w === i).length })).filter((x) => x.n).sort((a, b) => b.n - a.n), top = by[0]
  if (!top) return null
  return <section className="pane"><h2>لماذا تخطئ؟</h2><ul className="levels">{by.map(({ w, n }) => <li key={w[0]}><div className="row1"><span>{w[0]}</span><i role="img" aria-label={`${n} من ${es.length}`}><u style={{ width: `${(100 * n) / top.n}%` }} /></i><b>{n}</b></div></li>)}</ul><p><b>{top.w[0]}:</b> {top.w[1]} <a href={`#${top.w[2]}`}>{top.w[3]}</a></p></section>
}
/** أفكار البكالوريا المشتركة بين التمارين التي أخطأ فيها */
function Repeated({ ids }: { ids: string[] }) {
  const us = [...new Set(ids.map((id) => exercise(id)!.unit))].sort(); if (us.length) use(loadParts(us))
  const n = new Map<string, { t: string; n: number }>(); for (const id of ids) for (const x of ideasIn(id, exercise(id)!.unit)) n.set(x.k, { t: x.t, n: (n.get(x.k)?.n ?? 0) + 1 })
  const xs = [...n].filter(([, x]) => x.n > 1).sort((a, b) => b[1].n - a[1].n).slice(0, 4); if (!xs.length) return null
  return <section className="inside"><h2>أفكار مشتركة بين التمارين التي أخطأت فيها</h2><ul>{xs.map(([k, x]) => <li key={k}><a href={`#${teachHref(k)}`}><Icon n="bulb" s={18} /><span><Rich s={x.t.replace(/\*\*/g, '')} /><small>في {plural(x.n, 'تمرين', 'تمرينين', 'تمارين')} من كراسك</small></span></a></li>)}</ul></section>
}
/** إعادة الأخطاء واحدا بعد الآخر */
function Redo({ keys, end }: { keys: string[]; end: () => void }) {
  const [i, setI] = useState(0), [good, setGood] = useState(0), r = i < keys.length ? ref(keys[i]) : undefined
  if (!r) return <div className="quiz end"><b dir="ltr">{good} / {keys.length}</b><p>{good === keys.length ? 'صححتها كلها. تعود مرة أخرى بعد أيام للتأكد.' : 'ما لم تصبه يعود غدا.'}</p><button className="btn" onClick={end}>إلى الكراس</button></div>
  const next = (ok: boolean) => { if (ok) setGood(good + 1); setI(i + 1); scrollTo(0, 0) }, last = i + 1 === keys.length
  return <><p className="muted">{i + 1} من {keys.length} · <a href={r.ex ? `#ex-${r.id}` : `#lesson-${r.id}`}>{r.title}</a> · {unit(r.unit).short}</p>{r.ex ? <OneStep key={r.k} r={r} label={last ? 'النتيجة' : 'الموالي'} next={next} /> : <OneAsk key={r.k} r={r} label={last ? 'النتيجة' : 'الموالي'} next={next} />}</>
}
function OneAsk({ r, label, next }: { r: Ref; label: string; next: (ok: boolean) => void }) {
  const l = use(loadQuiz([r.unit])).find((x) => x.id === r.id), q = useMemo(() => l && keyed(l)[r.i], [l, r.i])
  return q ? <div className="quiz"><Ask q={q} label={label} next={next} /></div> : <div className="aside"><p>لم يعد هذا السؤال موجودا.</p><button className="btn sm" onClick={() => next(true)}>{label}</button></div>
}
function OneStep({ r, label, next }: { r: Ref; label: string; next: (ok: boolean) => void }) {
  const e = use(loadEx([r.id]))[0], q = e?.steps[r.i], id = `ex-${r.id}`, free = useOpen(id), [k, setK] = useState(0), [got, setGot] = useState<number>(), ts = useMemo(() => (q ? asks(e, r.i) : []), [e, q, r.i, free])
  if (!q) return <div className="aside"><p>لم يعد هذا السؤال موجودا.</p><button className="btn sm" onClick={() => next(true)}>{label}</button></div>
  const rate = (f: number) => { if (got === undefined) studied('s'); setGot(f); answered(r.k, f === 1, got !== undefined && got < 1) }
  return <article className="prose solo redo"><Blocks bs={e.intro} />{r.i > 0 && <details className="before"><summary>الأسئلة التي قبله</summary><ol>{e.steps.slice(0, r.i).map((x, j) => <li key={j}><Rich s={x.q} /></li>)}</ol></details>}
    <ol className="steps" start={r.i + 1} style={{ counterReset: `q ${r.i}` }}><li><p className="q"><Rich s={q.q} /></p>{ts.length > 0 && <Try ts={ts} at={[r.id, r.i]} open={free} done={() => { if (!free) rate(1) }} />}
      {free ? <Sol a={q.a} k={k} set={setK} /> : <LockBtn k={id} t={e.title} label="اكشف الحل" then={() => setK(q.a.length)} />}
      {free && k >= q.a.length && <div className="grade" role="group" aria-label="قيّم إجابتك"><span>إجابتي:</span>{([['كاملة', 1], ['جزئية', 0.5], ['خاطئة', 0]] as const).map(([l, f]) => <button key={l} aria-pressed={got === f} className={got === f ? 'on' : ''} onClick={() => rate(f)}>{l}</button>)}</div>}
      {got !== undefined && got < 1 && <Because k={r.k} />}</li></ol>
    <div className="acts">{got !== undefined ? <button className="btn" onClick={() => next(got === 1)}>{label}</button> : <button className="btn ghost sm" onClick={() => next(false)}>تجاوزه الآن</button>}</div></article>
}

/** 10 أسئلة من كل ما بدأه: كل سؤال من وحدة مختلفة عن التي قبلها */
export function MixPage() {
  const s = useStore(), on = levels(s).filter((l) => l.started).map((l) => l.n), [us] = useState(() => (on.length ? on : [1])), ls = use(loadQuiz(us)), [round, setRound] = useState(0)
  return <><header className="top"><h1>تدريب مختلط</h1><p>{us.length > 1 ? `أسئلة من ${plural(us.length, 'وحدة', 'وحدتين', 'وحدات')} بدأتها، مخلوطة كما في البكالوريا: عليك أن تعرف أولا أي قانون يناسب كل سؤال.` : 'أسئلة من الوحدة التي بدأتها. كلما بدأت وحدة جديدة اختلطت أسئلتها هنا.'}</p></header><div className="wrap"><Mix key={round} qs={useMemo(() => pickMix(ls, s), [ls, round]) /* eslint-disable-line */} again={() => { setRound(round + 1); scrollTo(0, 0) }} /></div></>
}
function Mix({ qs, again }: { qs: (Keyed & { unit: number })[]; again: () => void }) {
  const [res, setRes] = useState<boolean[]>([]), i = res.length, q = qs[i]
  if (!q) { const ok = res.filter(Boolean).length, us = [...new Set(qs.map((x) => x.unit))].sort(); return <div className="quiz end"><b dir="ltr">{ok} / {qs.length}</b><ul className="mixr">{us.map((u) => { const xs = qs.map((x, j) => [x.unit, res[j]] as const).filter(([n]) => n === u); return <li key={u}><i className="dot" style={{ background: unit(u).color }} /><span>{unit(u).short}</span><b>{xs.filter(([, r]) => r).length} من {xs.length}</b></li> })}</ul>{ok < qs.length && <p>ما أخطأت فيه في <a href="#errors">كراس الأخطاء</a>، ويعود إليك غدا.</p>}<div className="acts"><button className="btn" onClick={again}>10 أسئلة أخرى</button><a className="btn ghost" href="#exercises">إلى التمارين</a></div></div> }
  return <div className="quiz"><small>السؤال {i + 1} من {qs.length}</small><Ask key={q.k} q={q} label={i + 1 === qs.length ? 'النتيجة' : 'السؤال التالي'} next={(ok) => setRes([...res, ok])} /></div>
}
