/** أسئلة التمرين: يكتب التلميذ جوابه فيُصحَّح، ثم يكشف الحل سطرا سطرا أو كاملا، ثم يقيّم نفسه */
import { useMemo, useRef, useState } from 'react'
import type { Block, Exercise } from '../lib/blocks'
import { useOpen } from '../lib/free'
import { api, say } from '../lib/account'
import { SAY, asks, check, readNumber, type Target, type Verdict } from '../lib/result'
import { answered, because, studied, useStore } from '../lib/store'
import { Blocks, Form, Icon, M, Rich } from './bits'
import { LockBtn, LockCard } from './Gate'

const n = (v: number) => String(+v.toFixed(2)).replace('.', ',')
/** أسباب الخطأ، وما يُنصح به لكل سبب */
export const WHY: [string, string, string, string][] = [
  ['القانون', 'راجع بطاقات قوانين الوحدة قبل التمارين، واكتب القانون بالحروف قبل التعويض.', 'review', 'البطاقات'],
  ['الحساب', 'اكتب التعويض كاملا على الورقة، ثم أعد الحساب مرة ثانية بالآلة.', 'tools', 'الحاسبة العلمية'],
  ['الوحدة', 'حوّل كل المعطيات قبل التعويض: mL إلى L، و g إلى kg، و min إلى s.', 'tools/units', 'تحويل الوحدات'],
  ['قراءة البيان', 'ابدأ بالمحورين: المقدار والوحدة وسلم الرسم، ثم خذ نقطتين بعيدتين.', 'unit-1/data', 'صفحات البيانات'],
  ['فهم السؤال', 'ضع خطا تحت الفعل: احسب، استنتج، بيّن، عيّن. كل فعل يطلب شيئا مختلفا.', 'coach/time', 'نصائح الامتحان'],
]
/** خانة الجواب العددي. لا تكشف القيمة، فهي مفتوحة للجميع. at: التمرين ورقم السؤال، حين لا تكون القيمة إلا عند الخادم */
export function Try({ ts, open, done, at }: { ts: Target[]; open: boolean; done?: () => void; at?: [id: string, i: number] }) {
  const [v, setV] = useState<string[]>(ts.map(() => '')), [r, setR] = useState<(Verdict | 'what' | undefined)[]>([]), [miss, setMiss] = useState(0), box = useRef<(HTMLInputElement | null)[]>([]), all = r.length > 0 && ts.every((_, i) => r[i] === 'ok'), [busy, setBusy] = useState(false), [err, setErr] = useState('')
  const send = async () => { if (busy) return; if (v.every((x) => !x.trim())) { box.current[0]?.focus(); return } const xs = ts.map((_, i) => (v[i].trim() ? readNumber(v[i]) ?? 'what' : undefined)), far = ts.some((t) => Number.isNaN(t.v)); let got: (Verdict | null)[] = []; setErr('')
    if (far && xs.some((x) => typeof x === 'number')) { setBusy(true); try { got = (await api<{ r: (Verdict | null)[] }>('POST', 'check', { id: at![0], i: at![1], v: xs.map((x) => (typeof x === 'number' ? x : null)) })).r } catch (e) { setErr(say(e)); return } finally { setBusy(false) } }
    const out = xs.map((x, i) => (typeof x !== 'number' ? x : far ? got[i] ?? undefined : check(ts[i], x))); setR(out); if (out.some((x) => x && x !== 'ok' && x !== 'what')) setMiss(miss + 1); if (out.every((x) => x === 'ok') && !all) { studied('s'); done?.() } }
  return <Form className={`try${all ? ' ok' : ''}`} send={send}><span className="tl0">جوابك</span>{ts.map((t, i) => <div key={i} className={r[i] === 'ok' ? 'good' : r[i] ? 'no' : ''}><label><M t={`${t.sym}=`} /><input ref={(x) => { box.current[i] = x }} dir="ltr" autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={24} value={v[i]} aria-label="اكتب العدد" readOnly={all} onChange={(x) => { setV(v.map((o, j) => (j === i ? x.target.value : o))); setR(r.map((o, j) => (j === i ? undefined : o))) }} />{!all && <button type="button" className="p10" aria-label="أضف قوة العشرة" onClick={() => { setV(v.map((o, j) => (j === i ? (/10\^/.test(o) ? o : `${o}×10^`) : o))); box.current[i]?.focus() }}>×10<sup>n</sup></button>}{t.unit && <M t={t.unit} />}</label>{r[i] === 'ok' && <Icon n="check" s={19} />}</div>)}
    {!all && <button className="btn sm" disabled={busy}>{busy ? 'لحظة…' : 'تحقق'}</button>}
    <p role="status">{err || (all ? `صحيح. ${open ? 'قارن خطواتك بالحل: العلامة للطريقة أيضا.' : 'اكتب خطواتك كاملة على ورقتك: العلامة للطريقة أيضا.'}` : r.flatMap((x, i) => (x && x !== 'ok' ? [`${ts.length > 1 ? `الجواب ${i + 1}: ` : ''}${x === 'what' ? 'اكتب عددا فقط، مثل 3,2 أو 3,2×10^-3' : SAY[x]}`] : [])).join(' '))}{!all && miss > 2 && open ? ' اكشف أول سطر من الحل لتنطلق.' : ''}</p></Form>
}
/** الحل سطرا سطرا: أول سطر يكفي أحيانا ليكمل وحده */
export function Sol({ a, k, set }: { a: Block[]; k: number; set: (k: number) => void }) {
  return <>{k > 0 && <div className="sol"><Blocks bs={a.slice(0, k)} /></div>}{k < a.length && <div className="acts reveal">{a.length > 1 && <button className="btn ghost sm" onClick={() => set(k + 1)}>{k ? 'السطر الموالي' : 'أول سطر فقط'}</button>}<button className="btn ghost sm" onClick={() => set(a.length)}>{k ? 'بقية الحل' : 'اكشف الحل'}</button></div>}</>
}
/** لماذا أخطأت؟ اختيار السبب بنفسه يثبّت التصحيح */
export function Because({ k }: { k: string }) {
  const e = useStore().errs?.[k]; if (!e) return null
  return <div className="grade cause" role="group" aria-label="سبب الخطأ"><span>السبب:</span>{WHY.map(([l], i) => <button key={l} aria-pressed={e.w === i} className={e.w === i ? 'on' : ''} onClick={() => because(k, i)}>{l}</button>)}<small>حُفظ في <a href="#errors">كراس الأخطاء</a>، ويعود إليك غدا.</small></div>
}
export function Steps({ e, open, marks, mark }: { e: Exercise; open: boolean; marks: Record<string, number>; mark: (k: string, v: number) => void }) {
  const [show, setShow] = useState<Record<number, number>>({}), id = `ex-${e.id}`, free = useOpen(id), see = (i: number, k: number) => setShow((o) => ({ ...o, [i]: k })), ts = useMemo(() => e.steps.map((_, i) => asks(e, i)), [e, free])
  const rate = (i: number, v: number) => { const k = `${e.id}:${i}`, was = marks[k], full = e.steps[i].pts; if (was === undefined) studied('s'); mark(k, v); answered(`ex-${k}`, v === full, was !== undefined && was < full) }
  return <>{open && !free && <LockCard k={id} t={e.title}>حل هذا التمرين مقفل: {e.steps.length} أسئلة محلولة خطوة خطوة مع سلم التنقيط.</LockCard>}<ol className="steps">{e.steps.map((q, i) => { const k = `${e.id}:${i}`, at = open ? q.a.length : show[i] ?? 0, vis = free && at >= q.a.length; return <li key={i}><p className="q"><Rich s={q.q} /> <em>{n(q.pts)} ن</em></p>
    {!open && ts[i].length > 0 && <Try ts={ts[i]} open={free} at={[e.id, i]} />}
    {free ? <Sol a={q.a} k={at} set={(x) => see(i, x)} /> : !open && <LockBtn k={id} t={e.title} label="اكشف الحل" then={() => see(i, q.a.length)} />}
    {vis && <div className="grade" role="group" aria-label="قيّم إجابتك"><span>إجابتي:</span>{([['كاملة', 1], ['جزئية', 0.5], ['خاطئة', 0]] as const).map(([l, f]) => <button key={l} aria-pressed={marks[k] === q.pts * f} className={marks[k] === q.pts * f ? 'on' : ''} onClick={() => rate(i, q.pts * f)}>{l}</button>)}</div>}
    {vis && marks[k] !== undefined && marks[k] < q.pts && <Because k={`ex-${k}`} />}</li> })}</ol></>
}
