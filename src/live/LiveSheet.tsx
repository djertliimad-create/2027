/** واجهة الورقة الحية: الأعداد داخل النص تُكتب من جديد، ومعها لوحة معطيات وبيان وأسئلة وحل يتبعها */
import { Fragment, memo, use, useDeferredValue, useEffect, useId, useMemo, useState } from 'react'
import { askOpen, useOpen } from '../lib/free'
import { full } from '../lib/format'
import { num } from '../lib/num'
import { set, useStore } from '../lib/store'
import { rng } from '../physics'
import { LockBtn } from '../ui/Gate'
import { Icon, M, Rich } from '../ui/bits'
import { Try } from '../ui/Steps'
import { Line, Test, useFit } from '../ui/Working'
import { liveKey, loadLive, type Meta } from '.'
import { CHOICE, asked, asks, base, clamp, fresh, isStep, pack, parts, same, snap, solve, steps, unit, unpack, words, type Live, type Out, type P, type Par, type Q, type Row, type Share } from './kit'
import { Plot } from './Plot'

const SIG = 3
/** حقل عدد: يكتب التلميذ القيمة كما يشاء، وتُقبل عند الخروج أو بمفتاح Enter */
function useNumber(d: Par, v: number, put: (v: number) => void) {
  const [t, setT] = useState<string | null>(null)
  const done = () => { const x = parseFloat((t ?? '').replace(/[٫،,]/, '.').replace('−', '-')); if (Number.isFinite(x)) put(clamp(d, x)); setT(null) }
  return { value: t ?? full(v), inputMode: 'decimal' as const, dir: 'ltr' as const, autoComplete: 'off', 'aria-label': `${bare(d.t)}${d.u ? `، بين ${full(d.r[0])} و ${full(d.r[1])}` : ''}`, style: { width: `${Math.max(2, (t ?? full(v)).length) + 0.9}ch` }, onFocus: (e: React.FocusEvent<HTMLInputElement>) => e.target.select(), onChange: (e: React.ChangeEvent<HTMLInputElement>) => setT(e.target.value), onBlur: done, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter') { done(); (e.target as HTMLElement).blur() } const k = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0; if (k) { e.preventDefault(); setT(null); put(snap(d, v + k * d.st)) } } }
}
type Put = (k: string, v: number) => void
/** الاسم بلا رموز الصيغ، للقارئ الصوتي */
const bare = (s: string) => s.replace(/[$_{}^\\]/g, '')
function Num({ d, v, put, bare }: { d: Par; v: number; put: Put; bare?: boolean }) {
  const x = useNumber(d, v, (y) => put(d.k, y))
  return <span className={`lvn${v !== d.v ? ' ch' : ''}`} dir="ltr">{!bare && d.s && <M t={`${d.s}=`} />}<input {...x} />{d.u && <M t={unit(d.u).replace(/^\\[, ]/, '')} />}</span>
}
/** اختيار داخل النص: النقرة تنتقل إلى الاختيار الموالي الذي له معنى */
const Opt = ({ d, p, l, put }: { d: Par; p: P; l: Live; put: Put }) => <button className={`lvo${p[d.k] !== d.v ? ' ch' : ''}`} title={`${bare(d.t)}: انقر للتغيير`} onClick={() => { const n = d.opt!.length; for (let i = 1; i < n; i++) { const v = (p[d.k] + i) % n; if (!l.ok?.({ ...p, [d.k]: v })) return put(d.k, v) } put(d.k, (p[d.k] + 1) % n) }}><Rich s={d.opt![p[d.k]]} /></button>
/** النص: كل معطى فيه حقل يُكتب فيه */
export function Statement({ l, p, hide, put }: { l: Live; p: P; hide: string[]; put?: Put }) {
  // القوس وحرف العطف والنقطة تبقى مع العدد في نفس السطر
  const xs = parts(words(l, p)), glue = (i: number): [string, string] => { const a = xs[i - 1], b = xs[i + 1]; return [typeof a === 'string' ? (/(?:[(«]|(?<=^|\s)و\(?)$/.exec(a)?.[0] ?? '') : '', typeof b === 'string' ? (/^[)»،؛:.؟]+/.exec(b)?.[0] ?? '') : ''] }
  const one = (x: { k: string; bare: boolean }) => { const d = l.ps.find((y) => y.k === x.k)!; if (hide.includes(d.k)) return <span className="lvx" dir="ltr">{d.s && !d.opt && <M t={`${d.s}=`} />}<b>؟</b></span>; return !put ? (d.opt ? <Rich s={d.opt[p[d.k]]} /> : <M t={`${x.bare || !d.s ? '' : `${d.s}=`}${String(+p[d.k].toPrecision(7)).replace('.', ',')}${unit(d.u)}`} />) : d.opt ? <Opt d={d} p={p} l={l} put={put} /> : <Num d={d} v={p[d.k]} put={put} bare={x.bare} /> }
  return <p className="lvs">{xs.map((x, i) => { if (typeof x === 'string') return <Rich key={i} s={x.slice(typeof xs[i - 1] === 'object' ? glue(i - 1)[1].length : 0, x.length - (typeof xs[i + 1] === 'object' ? glue(i + 1)[0].length : 0))} />; const [a, b] = glue(i); return a || b ? <span key={i} className="nb">{a}{one(x)}{b}</span> : <Fragment key={i}>{one(x)}</Fragment> })}</p>
}
/** سطور الحل والمعطيات */
export function Rows({ rs }: { rs: Row[] }) {
  const out: React.ReactNode[] = []; let run: React.ReactNode[] = []
  const cut = (k: number) => { if (run.length) { out.push(<ol key={`o${k}`} className="lvl">{run}</ol>); run = [] } }
  rs.forEach((r, i) => { if (isStep(r)) { run.push(<Line key={i} x={r} sig={SIG} rich />); return } cut(i); out.push('say' in r ? <p key={i}><Rich s={r.say} /></p> : 'eq' in r ? (r.note ? <div key={i} className="step"><M t={r.eq} d /><small><Rich s={r.note} /></small></div> : <M key={i} t={r.eq} d />) : <div key={i} className="scroll"><table><thead><tr>{r.tab[0].map((c, j) => <th key={j}><Rich s={c} /></th>)}</tr></thead><tbody>{r.tab.slice(1).map((x, j) => <tr key={j}>{x.map((c, k) => <td key={k}><Rich s={c} /></td>)}</tr>)}</tbody></table></div>) })
  cut(rs.length); return <>{out}</>
}
const Answer = memo(function Answer({ rs }: { rs: Row[] }) { const box = useFit(rs); return <div className="sol" ref={box}><Rows rs={rs} /></div> })

/** لوحة المعطيات: مزلاج وعدد لكل معطى */
function Knob({ d, v, put, eye, hid }: { d: Par; v: number; put: Put; eye?: () => void; hid?: boolean }) {
  const id = useId(), x = useNumber(d, v, (y) => put(d.k, y)), log = d.r[0] > 0 && d.r[1] / d.r[0] > 60, to = (u: number) => (log ? d.r[0] * (d.r[1] / d.r[0]) ** u : d.r[0] + u * (d.r[1] - d.r[0])), at = log ? Math.log(v / d.r[0]) / Math.log(d.r[1] / d.r[0]) : (v - d.r[0]) / (d.r[1] - d.r[0])
  const eyeBtn = eye && <button className={`eye${hid ? ' on' : ''}`} aria-pressed={hid} title={hid ? 'أظهر هذا المعطى للتلميذ' : 'أخف هذا المعطى عن التلميذ'} onClick={eye}>{hid ? 'مخفي' : 'أخف'}</button>
  if (d.opt) return <div className="lvk opt"><span id={id}><Rich s={d.t} />{eyeBtn}</span><div className="chips" role="radiogroup" aria-labelledby={id}>{d.opt.map((o, i) => <button key={i} role="radio" aria-checked={v === i} className={v === i ? 'on' : ''} onClick={() => put(d.k, i)}><Rich s={o} /></button>)}</div></div>
  return <div className={`lvk${v !== d.v ? ' ch' : ''}`}><label htmlFor={id}><Rich s={d.t} /> {d.s && <M t={d.s} />}</label><span className="inp" dir="ltr"><button aria-label="أنقص" onClick={() => put(d.k, snap(d, v - d.st))}><Icon n="minus" s={15} /></button><input id={id} {...x} /><button aria-label="زد" onClick={() => put(d.k, snap(d, v + d.st))}><Icon n="plus" s={15} /></button>{d.u && <M t={unit(d.u).replace(/^\\[, ]/, '')} />}</span>
    <input type="range" dir="ltr" min={0} max={1000} value={Math.round(at * 1000)} aria-label={`${bare(d.t)}: مزلاج`} onChange={(e) => put(d.k, snap(d, log ? +to(+e.target.value / 1000).toPrecision(2) : to(+e.target.value / 1000)))} style={{ '--v': `${100 * at}%` } as React.CSSProperties} />{eyeBtn}</div>
}
export const Knobs = ({ l, p, hide, put, eye }: { l: Live; p: P; hide: string[]; put: Put; eye?: (k: string) => void }) => <div className="lvp">{l.ps.map((d) => (hide.includes(d.k) && !eye ? null : <Knob key={d.k} d={d} v={p[d.k]} put={put} hid={hide.includes(d.k)} eye={eye && words(l, p).includes(`{${d.k}`) ? () => eye(d.k) : undefined} />))}</div>

/** حالة الورقة: من رابط، أو مما حُفظ في الجهاز، أو من التطبيق الأصلي */
export function useSheet(m: Meta, code?: string) {
  const l = use(loadLive(m.n))[m.id], old = useStore().live?.[m.id], [s, setS] = useState<Share>(() => unpack(l, code ?? old)), [seed, setSeed] = useState(1), org = useMemo(() => base(l), [l])
  const save = (x: Share) => { setS(x); const c = pack(l, { ...x, hide: [], nosol: false }); set((st) => { const { [m.id]: _, ...rest } = st.live ?? {}; return { live: c === 'o' ? rest : { ...rest, [m.id]: c } } }) }
  return { l, s, org, p: s.p, changed: !same(s.p, org), put: ((k, v) => save({ ...s, p: { ...s.p, [k]: v } })) as Put, all: (p: P) => save({ ...s, p }), reset: () => save({ ...s, p: org }), more: () => { save({ ...s, p: fresh(l, seed + (Date.now() % 997), s.p) }); setSeed(seed + 1) }, eye: (k: string) => setS({ ...s, hide: s.hide.includes(k) ? s.hide.filter((x) => x !== k) : [...s.hide, k] }), nosol: () => setS({ ...s, nosol: !s.nosol }), seed }
}
export type SheetState = ReturnType<typeof useSheet>
/** الحل بهذه القيم. القيم التي لا معنى لها تُشرح ويبقى آخر حل مخفيا */
export const useOut = (h: SheetState) => { const p = useDeferredValue(h.p), was = useMemo(() => solve(h.l, h.org).o, [h.l, h.org]); return { ...useMemo(() => solve(h.l, p), [h.l, p]), was, code: pack(h.l, { p, hide: [], nosol: false }) } }

/** البيان والرسم مع خيال القيم الأصلية */
export const View = ({ h, o, was, sol }: { h: SheetState; o: Out; was?: Out; sol: boolean }) => (o.g || o.pic ? <div className="lvv2">{o.pic && <div className="lvpic">{o.pic(sol)}</div>}{o.g && <Plot g={o.g} old={h.changed && was?.g?.x[0] === o.g.x[0] && was.g.y[0] === o.g.y[0] ? was.g : undefined} sol={sol} set={h.put} />}{h.changed && o.g && <p className="lvold np"><i /> الخط المتقطع الرمادي: القيم الأصلية</p>}</div> : null)

/** جدول: القيمة الأصلية والقيمة الآن والنسبة بينهما */
function Compare({ o, was }: { o: Out; was: Out }) {
  const a = steps(was).filter((s) => s.key), rows = steps(o).filter((s) => s.key).flatMap((s) => { const w = a.find((x) => x.key === s.key && x.u === s.u); return w && Math.abs(w.v - s.v) > 1e-9 * Math.abs(w.v) ? [[s, w] as const] : [] }).slice(0, 8)
  const v = (s: Q['a'][number] & { v: number; u?: string; to?: [number, string] }) => (s.to ? `${num(s.v * s.to[0], 3)}${unit(s.to[1])}` : `${num(s.v, 3)}${unit(s.u)}`)
  return rows.length ? <div className="lvc"><h3>قبل التغيير وبعده</h3><div className="scroll"><table><thead><tr><th>النتيجة</th><th>الأصل</th><th>الآن</th><th>النسبة</th></tr></thead><tbody>{rows.map(([s, w], i) => <tr key={i}><td><M t={s.key!} /></td><td><M t={v(w)} /></td><td><M t={v(s)} /></td><td>{w.v ? <M t={`\\times ${num(s.v / w.v, 3)}`} /> : '—'}</td></tr>)}</tbody></table></div></div> : null
}
/** ماذا لو؟ معطى واحد يتغير، والتلميذ يتوقع قبل أن يرى */
function WhatIf({ h, code }: { h: SheetState; code: string }) {
  const [i, setI] = useState(0), [got, setGot] = useState<number>(), xs = useMemo(() => { const all = asks(h.l, unpack(h.l, code).p), r = rng(code.length * 31 + 7), by = [0, 1, 2, 3].map((k) => all.filter((x) => x.k === k).sort(() => r() - 0.5)), out = []; for (let j = 0; by.some((b) => b[j]); j++) for (const b of by) if (b[j]) out.push(b[j]); return out }, [h.l, code])
  useEffect(() => { setGot(undefined) }, [code, i])
  const q = xs[i % xs.length]; if (!q) return null
  const f = (v: number) => `${full(v)}`.replace('−', '-')
  return <section className="lvw np"><h3><Icon n="bulb" s={19} /> ماذا لو؟ توقّع قبل أن تجرب</h3>
    <p>{q.up ? 'ضاعفنا' : 'أنقصنا إلى النصف'} <b><Rich s={q.d.t} /></b> {q.d.s && <M t={`${q.d.s}:\\ ${f(h.p[q.d.k])}\\to${f(q.to)}${unit(q.d.u)}`} />} وبقيت المعطيات الأخرى كما هي. ماذا يحدث للمقدار <M t={q.s.key!} />؟</p>
    <div className="chips">{CHOICE.map((c, k) => <button key={c} aria-pressed={got === k} className={got === undefined ? '' : k === q.k ? 'yes' : got === k ? 'no' : ''} onClick={() => got === undefined && setGot(k)}>{c}</button>)}</div>
    {got !== undefined && <p role="status" className={got === q.k ? 'good' : 'bad'}>{got === q.k ? 'صحيح.' : `لا: ${CHOICE[q.k]}.`} {q.k !== 2 && <>النسبة بين القيمتين: <M t={num(q.b / q.a, 3)} />. </>}ارجع إلى العلاقة التي تعطي <M t={q.s.key!} /> وانظر أين يظهر {q.d.s ? <M t={q.d.s} /> : <Rich s={q.d.t} />}.</p>}
    {got !== undefined && <div className="acts"><button className="btn sm" onClick={() => setI(i + 1)}>سؤال آخر</button><button className="btn ghost sm" onClick={() => h.put(q.d.k, q.to)}>طبّق التغيير على الورقة</button></div>}</section>
}
/** الأسئلة: جواب يُكتب ثم حل يُكشف، سؤالا سؤالا أو كله */
export function Questions({ m, o, code, open, setOpen, free, nosol }: { m: Meta; o: Out; code: string; open: number[]; setOpen: (f: (o: number[]) => number[]) => void; free: boolean; nosol?: boolean }) {
  const k = liveKey(m), t = m.t, all = open.length === o.qs.length, flip = (i: number) => setOpen((x) => (x.includes(i) ? x.filter((j) => j !== i) : [...x, i])), whole = () => setOpen(() => (all ? [] : o.qs.map((_, i) => i)))
  return <><ol className="lvq">{o.qs.map((q, i) => { const on = free && !nosol && open.includes(i), ts = asked(q); return <li key={i}><p className="q"><Rich s={q.q} /></p>
    {!on && ts.length > 0 && <Try key={code} ts={ts} open={free && !nosol} />}
    {on && <Answer rs={q.a} />}
    {free && !nosol && <button className="btn ghost sm np" aria-expanded={on} onClick={() => flip(i)}>{on ? 'أخف الحل' : 'أظهر الحل'}</button>}</li> })}</ol>
    {nosol ? <p className="lvno"><Icon n="lock" s={17} /> أخفى الأستاذ الحل. اكتب أجوبتك فوق لتتحقق منها، ثم صحح معه في القسم.</p> : free ? <div className="acts np"><button className="btn sm" onClick={whole}>{all ? 'أخف كل الحل' : 'أظهر كل الحل'}</button></div> : <div className="lockcard np"><Icon n="lock" s={22} /><p>النص والبيان والأعداد وتصحيح الأجوبة مفتوحة للجميع. الحل خطوة خطوة بأعدادك مقفل.</p><LockBtn k={k} t={t} label="افتح الحل" then={whole} /></div>}</>
}
const Bad = ({ s, h }: { s: string; h: SheetState }) => <div className="lvbad" role="alert"><Icon n="warn" s={20} /><p><Rich s={s} /></p><button className="btn ghost sm" onClick={h.reset}>عد إلى القيم الأصلية</button></div>
const Same = ({ h }: { h: SheetState }) => <><button className="btn sm" onClick={h.more}><Icon n="restart" s={17} /> أعداد جديدة</button>{h.changed && <button className="btn ghost sm" onClick={h.reset}>القيم الأصلية</button>}</>

/** الورقة كاملة: نص، لوحة، بيان، أسئلة، ماذا لو */
export function Full({ m, h, teacher }: { m: Meta; h: SheetState; teacher: boolean }) {
  const free = useOpen(liveKey(m)), r = useOut(h), [open, setOpen] = useState<number[]>([]), nosol = h.s.nosol && !teacher, sol = free && !nosol && open.length > 0
  return <><section className="sb lv"><Statement l={h.l} p={h.p} hide={h.s.hide} put={h.put} />{r.o?.given && <Rows rs={r.o.given} />}<div className="acts np"><Same h={h} /></div></section>
    <section><h2><span>المعطيات{r.o?.g || r.o?.pic ? ' والبيان' : ''}</span></h2><div className="sb lv two">{r.o && <View h={h} o={r.o} was={r.was} sol={sol} />}<div className="lvside np"><p className="lvhint">غيّر أي عدد هنا أو داخل النص: كل ما في الورقة يتبعه.</p><Knobs l={h.l} p={h.p} hide={h.s.hide} put={h.put} eye={teacher ? h.eye : undefined} /></div></div></section>
    <section><h2><span>الأسئلة والحل</span></h2><div className="sb lv">{r.o ? <><Questions m={m} o={r.o} code={r.code} open={open} setOpen={setOpen} free={free} nosol={nosol} />{sol && h.changed && r.was && <Compare o={r.o} was={r.was} />}{sol && !!r.o.checks?.length && <div className="lvck"><h3>التحقق بطريقة ثانية</h3><ol>{r.o.checks.map((c) => <Test key={c.t} c={c} sig={SIG} rich />)}</ol></div>}<WhatIf h={h} code={r.code} /></> : <Bad s={r.bad!} h={h} />}</div></section></>
}
/** نسخة داخل صفحة التطبيقات: النص بأعداد قابلة للتغيير، واللوحة والبيان والحل تحته */
export function LiveApp({ m, title, first }: { m: Meta; title: string; first?: boolean }) {
  const h = useSheet(m), free = useOpen(liveKey(m)), r = useOut(h), [side, setSide] = useState(!!first), [sol, setSol] = useState(false), on = sol && free
  return <section className="app lva lv" id={`live-${m.id}`}><h3><Icon n="pen" s={18} /><span><Rich s={title} /></span></h3>
    <Statement l={h.l} p={h.p} hide={[]} put={h.put} />{r.o?.given && <Rows rs={r.o.given} />}
    {r.o ? <ol className="lvq">{r.o.qs.map((q, i) => <li key={i}><p className="q"><Rich s={q.q} /></p>{on && <Answer rs={q.a} />}</li>)}</ol> : <Bad s={r.bad!} h={h} />}
    <div className="acts np">{free ? <button className="btn ghost sm" aria-expanded={on} onClick={() => setSol(!on)}>{on ? 'أخف الحل' : 'أظهر الحل'}</button> : <button className="btn ghost sm lk" onClick={() => askOpen(liveKey(m), title, () => setSol(true))}><Icon n="lock" s={17} /> أظهر الحل</button>}<button className="btn ghost sm" aria-expanded={side} onClick={() => setSide(!side)}><Icon n="chart" s={17} /> {side ? 'أخف اللوحة' : 'المعطيات والبيان'}</button><Same h={h} /><a className="lkin" href={`#live/${m.id}`}>الورقة كاملة</a></div>
    {side && <div className="two">{r.o && <View h={h} o={r.o} was={r.was} sol={on} />}<div className="lvside np"><Knobs l={h.l} p={h.p} hide={[]} put={h.put} /></div></div>}</section>
}
/** سؤال مطبوع وسطور فارغة للجواب */
export const Blank = ({ o }: { o: Out }) => <ol className="lvq blank">{o.qs.map((q, i) => <li key={i}><p className="q"><Rich s={q.q} /></p></li>)}</ol>
export const Key = ({ o }: { o: Out }) => <ol className="lvq">{o.qs.map((q, i) => <li key={i}><p className="q"><Rich s={q.q} /></p><Fragment><Answer rs={q.a} /></Fragment></li>)}</ol>
