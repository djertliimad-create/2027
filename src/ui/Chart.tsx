import { useEffect, useMemo, useRef, useState } from 'react'
import type { Chart as Def } from '../sims/types'
import { bidiLine } from '../lib/bidi'
import { fmt, nz, short, ticks } from '../lib/format'
import { symParts } from '../lib/sym'
import { Sym } from './bits'

const N = 180, L = 46, R = 14, T = 22, B = 30
const Tsp = ({ s }: { s: string }) => <>{symParts(s).map((x, i) => (x.sub ? <tspan key={i} dy="3" fontSize="9">{x.t}</tspan> : <tspan key={i} dy={i && symParts(s)[i - 1].sub ? -3 : 0}>{x.t}</tspan>))}</>

/** منحنى مرتبط بالمخبر: المؤشر يتبع الزمن، والسحب على المنحنى يحرك المشهد */
export function Chart({ c, x: head, onScrub }: { c: Def; x: number | undefined; onScrub?: (x: number) => void }) {
  const box = useRef<HTMLDivElement>(null), [w, setW] = useState(420), [hov, setHov] = useState<number | null>(null), H = 208
  useEffect(() => { const ro = new ResizeObserver(() => box.current && setW(Math.max(240, box.current.clientWidth))); ro.observe(box.current!); return () => ro.disconnect() }, [])
  const x0 = c.x.min ?? 0, x1 = c.x.max
  const key = c.id + '|' + x0 + '|' + x1 + '|' + c.series.map((s) => [0.07, 0.31, 0.66, 1].map((u) => s.f(x0 + u * (x1 - x0)).toPrecision(6)).join()).join() + JSON.stringify(c.y) + JSON.stringify(c.points ?? '')
  const g = useMemo(() => {
    const rows = c.series.map((s) => Array.from({ length: N + 1 }, (_, i) => { const x = x0 + (i / N) * (x1 - x0); return [x, s.f(x)] as const }))
    const ys = [...rows.flat().map((r) => r[1]), ...(c.points ?? []).map((p) => p.y)].filter(Number.isFinite)
    let lo = c.y.min ?? Math.min(0, ...ys), hi = c.y.max ?? Math.max(...ys, lo)
    if (hi - lo < 1e-12) hi = lo + 1
    if (c.y.max === undefined) hi += (hi - lo) * 0.08
    if (c.y.min === undefined && lo < 0) lo -= (hi - lo) * 0.08
    return { rows, lo, hi }
    // المفتاح يلخص شكل المنحنيات لتجنب إعادة الحساب في كل إطار
    // eslint-disable-next-line
  }, [key])
  const X = (v: number) => L + ((v - x0) / (x1 - x0)) * (w - L - R), Y = (v: number) => T + ((g.hi - v) / (g.hi - g.lo)) * (H - T - B)
  const val = (v: number) => fmt(nz(v, g.hi - g.lo)), falls = (m: { x?: number }) => m.x !== undefined && !!c.series[0] && c.series[0].f(m.x + (x1 - x0) * 0.04) < c.series[0].f(m.x) - (g.hi - g.lo) * 0.005
  const inv = (e: React.PointerEvent) => { const r = box.current!.getBoundingClientRect(); return Math.max(x0, Math.min(x1, x0 + ((e.clientX - r.left - L) / (w - L - R)) * (x1 - x0))) }
  const near = (x: number) => c.points!.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a))
  const cur = hov ?? (head === undefined ? undefined : Math.max(x0, Math.min(x1, head))), hp = c.points && hov !== null ? near(hov) : undefined
  return (
    <figure className="chart">
      <figcaption className="legend">
        {c.series.map((s) => <span key={s.sym}><svg width="18" height="8" aria-hidden="true"><path d="M1 4h16" stroke={`var(--s${s.color})`} strokeWidth="3" strokeLinecap="round" strokeDasharray={s.dash ? '4 4' : undefined} /></svg>{s.name} <Sym s={s.sym} />{cur !== undefined && Number.isFinite(s.f(cur)) && <b dir="ltr">{val(s.f(cur))} {c.y.unit}</b>}</span>)}
        {c.points && <span>{(hp ?? c.points.find((p) => p.on))?.label} <b dir="ltr">{fmt((hp ?? c.points.find((p) => p.on))!.y)} {c.y.unit}</b></span>}
      </figcaption>
      <div ref={box} className={onScrub ? 'plot scrub' : 'plot'} onPointerMove={(e) => { const x = inv(e); setHov(x); if (e.buttons && onScrub) onScrub(x) }} onPointerDown={(e) => { if (onScrub) { e.currentTarget.setPointerCapture(e.pointerId); onScrub(inv(e)) } }} onPointerLeave={() => setHov(null)}>
        <svg width={w} height={H} direction="ltr" role="img" aria-label={`${c.title}: ${c.y.sym} بدلالة ${c.x.sym}`}>
          {ticks(g.lo, g.hi, 4).map((v) => <g key={v}><path d={`M${L} ${Y(v)}H${w - R}`} className={Math.abs(v) < 1e-12 ? 'axis' : 'grid'} /><text x={L - 7} y={Y(v) + 4} textAnchor="end">{short(v)}</text></g>)}
          {ticks(x0, x1, w < 380 ? 4 : 6).map((v) => <text key={v} x={X(v)} y={H - B + 17} textAnchor="middle">{short(v)}</text>)}
          <text x={L} y={12} className="lab"><Tsp s={c.y.sym} />{c.y.unit && ` (${c.y.unit})`}</text><text x={w - R} y={H - 1} textAnchor="end" className="lab"><Tsp s={c.x.sym} />{c.x.unit && ` (${c.x.unit})`}</text>
          {c.marks?.map((m, i) => <g key={i} className="mark">{m.x !== undefined && m.x <= x1 && <path d={`M${X(m.x)} ${m.y !== undefined ? Y(m.y) : T}V${H - B}`} />}{m.y !== undefined && m.y <= g.hi && <path d={`M${L} ${Y(m.y)}H${m.x !== undefined ? X(m.x) : w - R}`} />}{m.x !== undefined && m.y !== undefined && <circle cx={X(m.x)} cy={Y(m.y)} r="4" />}{(m.x === undefined || m.x <= x1) && <text x={m.x === undefined ? w - R - 4 : X(m.x) + 7} y={m.y !== undefined && m.x === undefined ? Y(m.y) - 6 : m.y !== undefined ? Math.max(T + 4, Y(m.y) + (Y(m.y) > H - B - 26 || falls(m) ? -8 : 16)) : T + 8} textAnchor={m.x === undefined ? 'end' : 'start'}><Tsp s={bidiLine(m.label)} /></text>}</g>)}
          {g.rows.map((r, i) => <path key={i} className="line" stroke={`var(--s${c.series[i].color})`} strokeDasharray={c.series[i].dash ? '5 5' : undefined} d={r.reduce((d, [x, y], j) => (Number.isFinite(y) ? d + (d && Number.isFinite(r[j - 1]?.[1]) ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(Math.max(g.lo - (g.hi - g.lo) * 0.02, Math.min(g.hi, y))).toFixed(1) : d), '')} />)}
          {c.points?.map((p) => <g key={p.label}><circle cx={X(p.x)} cy={Y(p.y)} r={p.on ? 7 : 5} fill={p.on ? 'var(--s2)' : 'var(--s1)'} className="ring" />{(p.on || p === hp) && <text className="lab" x={X(p.x)} y={Y(p.y) + (Y(p.y) < T + 30 ? 20 : -12)} textAnchor={X(p.x) > w - 50 ? 'end' : 'middle'}>{bidiLine(p.label ?? '')}</text>}</g>)}
          {cur !== undefined && c.series.length > 0 && <g className="head"><path d={`M${X(cur)} ${T}V${H - B}`} />{c.series.map((s, i) => { const y = s.f(cur); return Number.isFinite(y) && <circle key={i} cx={X(cur)} cy={Y(Math.max(g.lo, Math.min(g.hi, y)))} r="5" fill={`var(--s${s.color})`} className="ring" /> })}</g>}
        </svg>
      </div>
      <details className="vals"><summary>جدول القيم</summary><div className="scroll"><table dir="ltr"><thead><tr><th>{c.x.sym} {c.x.unit && `(${c.x.unit})`}</th>{c.series.map((s) => <th key={s.sym}>{s.sym} {c.y.unit && `(${c.y.unit})`}</th>)}{c.points && <><th>{c.y.sym} ({c.y.unit})</th><th /></>}</tr></thead><tbody>
        {c.points ? c.points.map((p) => <tr key={p.label}><td>{p.x}</td><td>{fmt(p.y)}</td><td>{p.label}</td></tr>) : Array.from({ length: 11 }, (_, i) => x0 + (i / 10) * (x1 - x0)).map((x) => <tr key={x}><td>{fmt(x)}</td>{c.series.map((s) => <td key={s.sym}>{Number.isFinite(s.f(x)) ? val(s.f(x)) : ''}</td>)}</tr>)}
      </tbody></table></div></details>
    </figure>
  )
}
