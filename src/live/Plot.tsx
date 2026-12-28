/** البيان الحي: ورق مليمتري يعاد رسمه مع المعطيات. نقطة تتحرك على المنحنى مع مماسها، ومقابض تُسحب فتغير المعطى نفسه */
import { useId, useRef, useState, type PointerEvent } from 'react'
import { A, C, L, T, type Col } from '../figures/kit'
import { num } from '../lib/num'
import { M } from '../ui/bits'
import { unit } from './kit'

type F = (x: number) => number
export interface Curve { f: F; c?: Col; /** اسم المنحنى، ومكان كتابته، وفوقه أم تحته */ n?: string; at?: number; below?: boolean; r?: [number, number]; dash?: boolean }
/** قراءة تظهر مع الحل: إسقاطان متقطعان وقيمتان على المحورين */
export interface Mark { x: number; y: number; lx?: string; ly?: string; t?: string }
/** مقبض: سحبه على البيان يغير المعطى k */
export interface Grab { k: string; x: number; y: number; to: (x: number, y: number) => number; t: string }
export interface Graph {
  /** الرمز، الوحدة، أكبر قيمة، أصغر قيمة */
  x: [string, string, number, number?]; y: [string, string, number, number?]
  c: Curve[]
  /** نقاط قياس */ pt?: [number, number][]
  mk?: Mark[]
  /** قطع مستقيمة تظهر مع الحل: مماس عند المبدأ، خط مقارب… */ seg?: [number, number, number, number, Col?][]
  /** خطوط من النص نفسه: جدار، مستوى الماء… وأشعة، تظهر دائما */ ob?: [number, number, number, number, Col?][]; vec?: [number, number, number, number, string, Col?][]
  /** نص داخل البيان */ tx?: [number, number, string, Col?][]
  /** المماس له معنى هنا: ميله هو المقدار، ووحدته، ومعامل يضرب فيه */ tan?: { s: string; u: string; k?: number }
  /** لا نقطة متحركة */ still?: true
  grab?: Grab[]
  /** نفس السلم على المحورين: مسار قذيفة */ eq?: true
  cap?: string
  /** قبل الحل لا يظهر إلا أول النقاط والنصوص والأشعة: البقية جواب */ ans?: [pt: number, tx: number, vec: number]
}
const step = (span: number, n: number) => { const raw = span / n, p = 10 ** Math.floor(Math.log10(raw)); return [1, 2, 5, 10].map((k) => k * p).find((k) => k >= raw * 0.999)! }
const lab = (v: number) => { const a = Math.abs(v); return a && (a >= 1e5 || a < 1e-3) ? `${String(+(v / 10 ** Math.floor(Math.log10(a))).toPrecision(3)).replace('.', ',')}.10^{${Math.floor(Math.log10(a))}}` : String(+v.toPrecision(4)).replace('.', ',').replace('-', '−') }
/** عدد التدريجات وقيمة الواحدة: كلها قيم بسيطة كما يرسمها التلميذ */
export function scale(max: number, min = 0, n = 8) { const hi = Math.max(max, min + 1e-12), lo = min, d = step(hi - lo, n); return { d, lo: Math.floor(lo / d + 1e-9) * d, hi: Math.ceil(hi / d - 1e-9) * d } }
const W = 400, RM = 20, TM = 30, BM = 38
type Box = { x: ReturnType<typeof scale>; y: ReturnType<typeof scale> }
/** قيمة مقروءة على المحور: ثلاثة أرقام معنوية */
const lab3 = (v: number) => lab(+v.toPrecision(3)), plainU = (s: string) => s.replace(/\\[,;]/g, ' ')
function frame(g: Graph, old?: Graph): Box {
  const big = (i: 'x' | 'y', k: 2 | 3) => (k === 2 ? Math.max : Math.min)(...[g, ...(old ? [old] : [])].map((q) => (q[i][k] as number | undefined) ?? 0))
  const x = scale(big('x', 2), big('x', 3), 8); if (!g.eq) return { x, y: scale(big('y', 2), big('y', 3), 6) }
  // سلم واحد: نفس التدريجة على المحورين، وارتفاع يكفي لرؤية الشكل
  const lo = Math.floor(Math.min(0, big('y', 3)) / x.d + 1e-9) * x.d; return { x, y: { d: x.d, lo, hi: Math.ceil(Math.max(big('y', 2), lo + 0.4 * (x.hi - x.lo)) / x.d - 1e-9) * x.d } }
}
/**
 * old: بيان القيم الأصلية، يرسم خفيفا للمقارنة. sol: تظهر قراءات الحل. set: يستقبل سحب المقابض.
 */
export function Plot({ g, old, sol, set }: { g: Graph; old?: Graph; sol?: boolean; set?: (k: string, v: number) => void }) {
  const id = useId().replace(/\W/g, ''), svg = useRef<SVGSVGElement>(null), hold = useRef<Box | null>(null), [cur, setCur] = useState<number>(), [tan, setTan] = useState(!!g.tan), [on, setOn] = useState('')
  const b = hold.current ?? frame(g, old), { x, y } = b, nx = Math.round((x.hi - x.lo) / x.d), ny = Math.round((y.hi - y.lo) / y.d)
  const ticksY = Array.from({ length: ny + 1 }, (_, i) => y.lo + i * y.d), ticksX = Array.from({ length: nx + 1 }, (_, i) => x.lo + i * x.d), plainLen = (s: string) => s.replace(/[_^{}]/g, '').length
  const LM = Math.min(74, 16 + Math.max(...ticksY.map((v) => plainLen(lab(v))), ...(sol ? (g.mk ?? []).map((m) => plainLen(m.ly ?? lab3(m.y))) : [])) * 6.8), w = W - LM - RM
  const H = g.eq ? Math.max(110, Math.min(330, (w * (y.hi - y.lo)) / (x.hi - x.lo))) : 228, sx = g.eq ? Math.min(w / (x.hi - x.lo), H / (y.hi - y.lo)) : 0
  const X: F = (v) => LM + (g.eq ? (v - x.lo) * sx : ((v - x.lo) / (x.hi - x.lo)) * w), Y: F = (v) => TM + H - (g.eq ? (v - y.lo) * sx : ((v - y.lo) / (y.hi - y.lo)) * H), x1 = X(x.hi), yT = Y(y.hi), y0 = Y(y.lo), ox = Y(y.hi < 0 ? y.lo : Math.max(y.lo, 0)), full = TM + H + BM
  const at = (e: PointerEvent): [number, number] => { const r = svg.current!.getBoundingClientRect(), k = W / r.width, px = (e.clientX - r.left) * k, py = (e.clientY - r.top) * k; return [Math.max(x.lo, Math.min(x.hi, x.lo + ((px - LM) / (x1 - LM)) * (x.hi - x.lo))), Math.max(y.lo, Math.min(y.hi, y.lo + ((y0 - py) / (y0 - yT)) * (y.hi - y.lo)))] }
  const line = (c: Curve) => { const [a, z] = c.r ?? [x.lo, x.hi]; let pen = false; return Array.from({ length: 201 }, (_, i) => a + (i / 200) * (Math.min(z, x.hi) - a)).map((v) => { const u = c.f(v); if (!Number.isFinite(u)) { pen = false; return '' } const s = `${pen ? 'L' : 'M'}${X(v).toFixed(1)} ${Math.max(-400, Math.min(900, Y(u))).toFixed(1)}`; pen = true; return s }).join('') }
  const m = g.c[0], [lo, hi] = m ? [Math.max(x.lo, m.r?.[0] ?? x.lo), Math.min(x.hi, m.r?.[1] ?? x.hi)] : [0, 0], cx = m && !g.still ? Math.max(lo, Math.min(hi, cur ?? lo + (hi - lo) * 0.25)) : undefined, cy = cx === undefined ? NaN : m.f(cx)
  const h = (x.hi - x.lo) / 2000, k = cx === undefined ? NaN : (m.f(Math.min(hi, cx + h)) - m.f(Math.max(lo, cx - h))) / (Math.min(hi, cx + h) - Math.max(lo, cx - h))
  const tline = () => { const f = (v: number) => cy + k * (v - cx!), xs = [x.lo, x.hi, ...(k ? [cx! + (y.hi - cy) / k, cx! + (y.lo - cy) / k] : [])].filter((v) => v >= x.lo - 1e-9 && v <= x.hi + 1e-9 && f(v) >= y.lo - y.d * 1e-6 && f(v) <= y.hi + y.d * 1e-6).sort((p, q) => p - q); return xs.length > 1 ? `M${X(xs[0])} ${Y(f(xs[0]))}L${X(xs[xs.length - 1])} ${Y(f(xs[xs.length - 1]))}` : '' }
  const grid = (n: number, sub: number, v: boolean) => Array.from({ length: n * sub + 1 }, (_, i) => (sub > 1 && i % sub === 0 ? '' : v ? `M${(LM + (i / (n * sub)) * (x1 - LM)).toFixed(1)} ${yT}V${y0}` : `M${LM} ${(y0 - (i / (n * sub)) * (y0 - yT)).toFixed(1)}H${x1}`)).join('')
  const mk = sol ? g.mk ?? [] : [], hid = (v: number, p: 'x' | 'y') => mk.some((q) => (p === 'x' ? !q.lx && Math.abs(X(q.x) - X(v)) < 24 : q.ly !== '' && Math.abs(Y(q.y) - Y(v)) < 12))
  /** قراءتان متقاربتان على المحور: نكتب الأولى، والاسم قبل العدد */
  const cut = (i: number, p: 'x' | 'y') => mk.some((o, j) => { const q = mk[i], a = p === 'x' ? q.lx : q.ly, b = p === 'x' ? o.lx : o.ly; if (j === i || b === '' || (p === 'x' && !a !== !b)) return false; return (p === 'x' ? Math.abs(X(q.x) - X(o.x)) < (a ? 15 : 26) : Math.abs(Y(q.y) - Y(o.y)) < 12) && (!a === !b ? j < i : !a) })
  const axis = (s: string, u: string) => (u ? `${s} (${u})` : s), read = (s: string, v: number, u: string) => `${s}=${num(Math.abs(v) < 1e-9 * Math.max(Math.abs(y.hi), Math.abs(x.hi)) ? 0 : v, 3)}${unit(u)}`
  return <figure className="lvg">
    <svg ref={svg} viewBox={`0 0 ${W} ${full}`} direction="ltr" role="img" aria-label={`بيان ${g.y[0]} بدلالة ${g.x[0]}`} className={cx === undefined ? '' : 'move'} onPointerDown={(e) => { if (cx === undefined || on) return; e.currentTarget.setPointerCapture(e.pointerId); setCur(at(e)[0]) }} onPointerMove={(e) => { if (cx !== undefined && !on && (e.pointerType === 'mouse' || e.buttons)) setCur(at(e)[0]) }}>
      <defs><clipPath id={id}><rect x={LM} y={yT} width={x1 - LM} height={y0 - yT} /></clipPath></defs>
      <g className="mm"><path d={grid(nx, w / nx > 24 ? 5 : 2, true) + grid(ny, H / ny > 24 ? 5 : 2, false)} stroke={C.line} strokeWidth=".6" opacity=".6" fill="none" /><path d={grid(nx, 1, true) + grid(ny, 1, false)} stroke={C.mut} strokeWidth=".8" opacity=".42" fill="none" /></g>
      <A p={[LM, y0, LM, yT - 13]} w={1.7} /><A p={[LM, ox, x1 + 15, ox]} w={1.7} />
      <T x={LM + 8} y={yT - 9} s={axis(g.y[0], '')} a="s" z={14} b />{g.y[1] && <T x={LM + 17 + plainLen(g.y[0]) * 8} y={yT - 9} s={`(${plainU(g.y[1])})`} a="s" z={12} c="mut" />}
      <T x={x1 + 14} y={ox - 8} s={axis(g.x[0], plainU(g.x[1]))} a="e" z={13} b />
      <g className="halo">{ticksX.map((v, i) => (nx > 9 && i % 2) || hid(v, 'x') || (v === x.lo && y.lo < 0) ? null : <T key={i} x={X(v)} y={(y.lo < 0 ? ox : y0) + 16} s={lab(Math.abs(v) < x.d * 1e-6 ? 0 : v)} z={11.5} c="mut" />)}
      {ticksY.map((v, i) => hid(v, 'y') || (v === y.lo && x.lo === 0 && y.lo === 0) ? null : <T key={i} x={LM - 6} y={Y(v) + 4} s={lab(Math.abs(v) < y.d * 1e-6 ? 0 : v)} z={11.5} a="e" c="mut" />)}</g>
      <g clipPath={`url(#${id})`}>
        {old?.c.map((c, i) => <path key={i} d={line(c)} stroke={C.mut} strokeWidth="1.6" strokeDasharray="5 5" fill="none" opacity=".75" />)}
        {g.c.map((c, i) => <L key={i} d={line(c)} c={c.c ?? (['b', 'o', 'g', 'p'] as const)[i % 4]} w={2.5} dash={c.dash} />)}
        {sol && g.seg?.map(([p, q, r, s, c], i) => <L key={i} d={`M${X(p)} ${Y(q)}L${X(r)} ${Y(s)}`} c={c ?? 'g'} w={1.8} dash="7 4" />)}
        {cx !== undefined && tan && g.tan && Number.isFinite(k) && <L d={tline()} c="g" w={2} />}
      </g>
      {g.ob?.map(([p, q, u, v, c], i) => <L key={`b${i}`} d={`M${X(p)} ${Y(q)}L${X(u)} ${Y(v)}`} c={c ?? 'ink'} w={4} />)}
      {(g.ans && !sol ? g.vec?.slice(0, g.ans[2]) : g.vec)?.map(([p, q, u, v, n, c], i) => <A key={`v${i}`} p={[X(p), Y(q), X(u), Y(v)]} c={c ?? 'g'} l={n} dx={X(u) >= X(p) ? 13 : -13} dy={Y(v) > Y(q) ? 12 : -5} />)}
      {(g.ans && !sol ? g.pt?.slice(0, g.ans[0]) : g.pt)?.map(([p, q], i) => <path key={i} d={`M${X(p) - 4} ${Y(q)}h8M${X(p)} ${Y(q) - 4}v8`} stroke={C.r} strokeWidth="1.8" />)}
      <g className="halo">{g.c.map((c, i) => { if (!c.n) return null; const v = c.at ?? (c.r?.[1] ?? x.hi) * 0.72, u = c.f(v); return Number.isFinite(u) && <T key={i} x={Math.min(x1 - 6, Math.max(LM + 14, X(v)))} y={Math.max(yT + 12, Math.min(y0 - 6, Y(u) + (c.below ? 18 : -9)))} s={c.n} z={13} c={c.c ?? (['b', 'o', 'g', 'p'] as const)[i % 4]} b /> })}</g>
      {(g.ans && !sol ? g.tx?.slice(0, g.ans[1]) : g.tx)?.map(([p, q, s, c], i) => <T key={i} x={X(p)} y={Y(q)} s={s} z={12.5} c={c} />)}
      {mk.map((q, i) => <g key={i} className="halo"><L d={`M${LM} ${Y(q.y)}H${X(q.x)}V${ox}`} c="r" w={1.4} dash="3 3" /><circle cx={X(q.x)} cy={Y(q.y)} r="3.6" fill={C.r} /><T x={X(q.x)} y={ox + (q.lx ? 30 : 17)} s={cut(i, 'x') ? '' : q.lx ?? lab3(q.x)} z={12.5} c="r" b />{q.ly !== '' && !cut(i, 'y') && <T x={LM - 6} y={Y(q.y) + 4} s={q.ly ?? lab3(q.y)} z={12.5} a="e" c="r" b />}{q.t && <T x={X(q.x) + 8} y={Y(q.y) - 8} s={q.t} a="s" z={12.5} c="r" b />}</g>)}
      {cx !== undefined && Number.isFinite(cy) && Y(cy) >= yT - 1 && Y(cy) <= y0 + 1 && <g className="cur"><path d={`M${LM} ${Y(cy)}H${X(cx)}V${ox}`} stroke={C.ink} strokeWidth="1" strokeDasharray="2 3" fill="none" opacity=".7" /><circle cx={X(cx)} cy={Y(cy)} r="5" fill={C.bg} stroke={C.ink} strokeWidth="2" /></g>}
      {set && g.grab?.map((q) => X(q.x) <= x1 + 1 && Y(q.y) >= yT - 1 && Y(q.y) <= y0 + 1 && <g key={q.k + q.t} className="grab" onPointerDown={(e) => { e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId); hold.current = b; setOn(q.k) }} onPointerMove={(e) => { if (on === q.k) set(q.k, q.to(...at(e))) }} onPointerUp={() => { hold.current = null; setOn('') }} onPointerCancel={() => { hold.current = null; setOn('') }}><circle cx={X(q.x)} cy={Y(q.y)} r="20" fill="transparent" /><circle cx={X(q.x)} cy={Y(q.y)} r="8" fill={C.o} stroke={C.bg} strokeWidth="2.5" /><title>{q.t}</title></g>)}
    </svg>
    {(cx !== undefined || g.grab || g.cap) && <figcaption>
      {cx !== undefined && <div className="lvr np"><input type="range" dir="ltr" min={0} max={400} value={Math.round(((cx - lo) / (hi - lo)) * 400)} aria-label={`حرك النقطة على المنحنى: ${g.x[0]}`} onChange={(e) => setCur(lo + (+e.target.value / 400) * (hi - lo))} style={{ '--v': `${(100 * (cx - lo)) / (hi - lo)}%` } as React.CSSProperties} />{g.tan && <button className={tan ? 'on' : ''} aria-pressed={tan} onClick={() => setTan(!tan)}>المماس</button>}</div>}
      {cx !== undefined && <p className="lvv np" dir="ltr"><M t={read(tsym(g.x[0]), cx, texu(g.x[1]))} /><M t={read(tsym(g.y[0]), cy, texu(g.y[1]))} />{tan && g.tan && Number.isFinite(k) && <M t={read(g.tan.s, k * (g.tan.k ?? 1), g.tan.u)} />}</p>}
      {set && g.grab && <p className="lvh np">{g.grab.map((q) => q.t).join(' ')}</p>}{g.cap && <p>{g.cap}</p>}</figcaption>}
  </figure>
}
/** رموز الرسم إلى TeX: x_{max} كما هي، والوحدات بحروفها */
const tsym = (s: string) => s.replace(/σ/g, '\\sigma').replace(/θ/g, '\\theta').replace(/τ/g, '\\tau').replace(/%/g, '\\%').replace(/(ln|log)\(/g, '\\$1(')
const texu = (s: string) => s.replace(/^10\^/, '\\times10^').replace(/µ/g, '\\mu ').replace(/Ω/g, '\\Omega ').replace(/·/g, '\\cdot ').replace(/%/g, '\\%').replace(/ /g, '\\,')
