import { useMemo } from 'react'
import { digits } from '../lib/format'
import { set, useStore } from '../lib/store'
import { CALC } from '../sims/calc'
import type { P } from '../sims/types'
import { Icon, M, Sym, Txt } from './bits'
import { Field, type Sim } from './Lab'
import { Line, Test, useFit } from './Working'

const SIG = [3, 4, 5, 6]
/** عدد الأرقام المعنوية المختار، يطبق على القراءات والمنحنيات والحساب */
export function useDigits() { const n = useStore().sig ?? 3; digits.n = SIG.includes(n) ? n : 3; return digits.n }
/** أثر زيادة 1% في كل مقدار على النتائج الرئيسية */
function effects(s: Sim, t: number) {
  const f = CALC[s.def.id], base = f(s.p, t, 6).steps.filter((x) => x.key), xs = s.def.params.filter((d) => !d.options && !d.int && s.p[d.key] !== 0)
  const row = (q: P, u: number) => { const ys = f(q, u, 6).steps; return base.map((b) => { const y = ys.find((x) => x.key === b.key); return !y || Math.abs(b.v) < 1e-9 * (b.ref ?? 0) || b.v === 0 ? NaN : 100 * (y.v / b.v - 1) }) }
  const at = s.def.timeline && t > 0 && !['fission', 'bohr'].includes(s.def.id) ? row(s.p, t * 1.01) : []
  return { keys: base.map((b) => b.key!), rows: [...xs.map((d) => ({ sym: d.sym ?? d.label, r: row({ ...s.p, [d.key]: s.p[d.key] * 1.01 }, t) })), ...(at.some((v) => Math.abs(v) >= 0.005) ? [{ sym: s.def.timeline!.sym, r: at }] : [])] }
}
const sgn = (v: number) => (Number.isNaN(v) ? '—' : Math.abs(v) < 0.005 ? '0' : `${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(2).replace('.', ',')}%`)
/** أثناء العرض يتقدم الحساب بخطوات حتى يبقى مقروءا، وعند التوقف يأخذ اللحظة بالضبط */
const calm = (s: Sim) => (s.playing && s.max ? (Math.floor((s.t / s.max) * 24) / 24) * s.max : s.t)
/** لحظات مميزة من المنحنيات: ثابت الزمن، نصف العمر، التكافؤ… */
const moments = (s: Sim, at: [string, number][] = []) => {
  const out: [string, number][] = [...at]; if (!s.def.timeline) return out
  for (const c of s.def.charts(s.p, s.t)) if (c.at === undefined) for (const m of c.marks ?? []) if (m.x && m.x <= s.max * 1.0001 && !out.some(([, x]) => Math.abs(x - m.x!) < 1e-6 * s.max)) out.push([m.label.replace(/^.*عند /, ''), m.x])
  const tau = out.find(([l]) => l === 'τ'); if (tau && s.def.id !== 'decay' && 5 * tau[1] <= s.max) out.push(['5τ', 5 * tau[1]])
  return out
}
export function CalcPanel({ s, sig }: { s: Sim; sig: number }) {
  const t = calm(s), c = useMemo(() => CALC[s.def.id](s.p, t, sig), [s.def, s.p, t, sig]), e = useMemo(() => effects(s, t), [s.def, s.p, t]), tl = s.def.id === 'bohr' ? undefined : s.def.timeline, box = useFit(c), ms = moments(s, c.at) // eslint-disable-line
  return <section className="p-calc" id="calc">
    <header><h2>المعادلات والحساب والدقة</h2><div className="sig"><span id="sig">الأرقام المعنوية</span><div className="seg" role="radiogroup" aria-labelledby="sig">{SIG.map((n) => <button key={n} role="radio" aria-checked={sig === n} className={sig === n ? 'on' : ''} onClick={() => { digits.n = n; set({ sig: n }) }}>{n}</button>)}</div></div></header>
    <div className="cgrid" ref={box}>
      <div className="c-eq"><h3>معادلات هذه المحاكاة</h3><ol>{c.eqs.map((x) => <li key={x.t}><p><Txt s={x.t} /></p><M t={x.s} d /></li>)}</ol></div>
      <div className="c-num"><h3>الحساب بالقيم الحالية</h3>
        {tl && <div className="when"><Field d={{ key: 'at', label: tl.sym === 'V' ? 'الحجم المضاف' : tl.sym === 't' ? 'اللحظة' : '', sym: tl.sym, unit: tl.unit, min: 0, max: s.max, step: s.max / 1000, def: 0 }} v={s.t} set={s.seek} />{ms.length > 0 && <div className="chips">{ms.map(([l, x]) => <button key={l} className={Math.abs(s.t - x) < 1e-6 * s.max ? 'on' : ''} onClick={() => s.seek(x)}><Sym s={l} /></button>)}</div>}</div>}
        <ol>{c.steps.map((x) => <Line key={x.t + x.f} x={x} sig={sig} />)}</ol></div>
      <div className="c-acc"><h3>الدقة والتحقق</h3>
        {c.checks.length > 0 && <ol>{c.checks.map((x) => <Test key={x.t} c={x} sig={sig} />)}</ol>}
        <h4>طريقة الحساب</h4><p><Txt s={c.how} /></p>
        {e.rows.length > 0 && <><h4>أثر خطأ قياس قدره 1%</h4><p>لو زاد كل مقدار بـ 1% وحده، تتغير النتائج هكذا. المقدار صاحب أكبر أثر هو الذي يجب قياسه بأكبر دقة.</p><div className="scroll"><table dir="ltr"><thead><tr><th>+1%</th>{e.keys.map((k) => <th key={k}><M t={k} /></th>)}</tr></thead><tbody>{e.rows.map((r) => <tr key={r.sym}><th><Sym s={r.sym} /></th>{r.r.map((v, i) => <td key={i}>{sgn(v)}</td>)}</tr>)}</tbody></table></div></>}
        <h4>كم رقما نكتب؟</h4><p>النتيجة لا تكون أدق من المعطيات: معطيات بثلاثة أرقام معنوية تعطي نتيجة بثلاثة. القيم الوسيطة هنا مكتوبة برقمين إضافيين، حتى لا يتراكم خطأ التقريب.</p></div>
    </div>
  </section>
}
/** داخل الدرس: المعادلات والنتائج الرئيسية فقط */
export function MiniCalc({ s }: { s: Sim }) {
  const sig = useDigits(), t = calm(s), c = useMemo(() => CALC[s.def.id](s.p, t, sig), [s.def, s.p, t, sig]), box = useFit(c)
  return <details className="minicalc"><summary><Icon n="formula" s={18} /> معادلات هذه المحاكاة وحسابها</summary><div ref={box}><ol>{c.eqs.map((x) => <li key={x.t}><p><Txt s={x.t} /></p><M t={x.s} d /></li>)}</ol><h4>الحساب بالقيم الحالية</h4><ol className="c-num">{c.steps.filter((x) => x.key).map((x) => <Line key={x.t + x.f} x={x} sig={sig} />)}</ol></div></details>
}
