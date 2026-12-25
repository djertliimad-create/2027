import { A, C, L, T, fig, trace, type Col, type Fig } from './kit'

/** بيانات على ورق مليمتري كما في مواضيع البكالوريا: التدريجة الأولى فقط مكتوبة، والباقي يُقرأ بالعدّ. */
type F = (x: number) => number
const flat = (n: number) => Math.abs(n - 1) < 1e-6
/** s·t اللازم لتبقى النسبة q من التغير، لتفاعل رتبته n */
const span = (q: number, n: number) => (flat(n) ? -Math.log(q) : (q ** (1 - n) - 1) / (n - 1))
const solve = (f: F, target: number) => { let a = -0.95, b = 8; const up = f(b) > f(a); for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (f(m) < target === up) a = m; else b = m } return (a + b) / 2 }
/**
 * منحنى حركي من y0 إلى yf يحقق ما يُقرأ على البيان:
 * tan: فاصلة تقاطع مماس المبدأ مع الخط المقارب، half: زمن نصف التفاعل، at: نقطة (وميل المماس فيها).
 */
export function kin(y0: number, yf: number, o: { tan?: number; half?: number; at?: [number, number, number?] }): F {
  const [t, q] = o.at ? [o.at[0], (o.at[1] - yf) / (y0 - yf)] : [o.half ?? o.tan! * Math.LN2, 0.5], slope = o.at?.[2]
  const n = slope !== undefined ? solve((k) => span(q, k) * q ** k, (t * Math.abs(slope)) / Math.abs(y0 - yf)) : o.tan ? solve((k) => span(q, k), t / o.tan) : 1, s = span(q, n) / t
  return (x) => yf + (y0 - yf) * (flat(n) ? Math.exp(-s * x) : Math.max(0, 1 + (n - 1) * s * x) ** (-1 / (n - 1)))
}
/** منحنى أملس رتيب يمر بنقاط القياس، ومع كل نقطة ميلها إن كان معلوما */
export function thru(p: [number, number, number?][]): F {
  const h = p.slice(1).map((q, i) => q[0] - p[i][0]), d = p.slice(1).map((q, i) => (q[1] - p[i][1]) / h[i])
  const m = p.map((q, i) => q[2] ?? (i === 0 ? d[0] : i === p.length - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])))
  return (x) => { const i = Math.max(0, Math.min(h.length - 1, p.findIndex((q) => q[0] >= x) - 1)), t = Math.min(1, (x - p[i][0]) / h[i]), u = 1 - t; return p[i][1] * (1 + 2 * t) * u * u + m[i] * h[i] * t * u * u + p[i + 1][1] * t * t * (3 - 2 * t) - m[i + 1] * h[i] * t * t * u }
}
export interface Gr {
  x: string; y: string
  /** عدد التدريجات وقيمة الواحدة على كل محور */
  n: [number, number]; d: [number, number]
  /** كتابة التدريجة الأولى إذا اختلفت عن قيمتها */
  l?: [string?, string?]
  /** تدريجات تحت محور الفواصل */
  o?: number
  /** قيمة المبدأ على كل محور إذا لم يبدأ التدريج من الصفر */
  b?: [number, number]
  c: { f: F; r?: [number, number]; c?: Col; n?: [number, number, string]; end?: boolean; dash?: boolean }[]
  /** لحظات المماسات: [t، رقم المنحنى] */
  tg?: [number, number?][]
  pt?: [number, number][]
  /** إسقاطات تظهر في رسم الحل */
  pr?: [number, number, string?, string?][]
}
export const slopeAt = (f: F, t: number, u: number) => (t < u ? (f(t + u) - f(t)) / u : (f(t + u) - f(t - u)) / (2 * u))
const cm = (v: number) => String(+v.toPrecision(4)).replace('.', ',')
export function graph(g: Gr, sol = false): Fig {
  const [nx, ny] = g.n, [dx, dy] = g.d, o = g.o ?? 0, [bx, by] = g.b ?? [0, 0], long = Math.max(g.l?.[1]?.length ?? cm(by + dy).length, ...(sol ? (g.pr ?? []).map((p) => (p[3] ?? cm(p[1])).length) : []))
  const LM = Math.max(28, 12 + long * 6.6), s = Math.min((320 - LM - 26) / nx, 216 / ny, 42), W = nx * s, H = ny * s, x0 = LM + (320 - LM - 26 - W) / 2, y0 = 30, H0 = y0 + H + 26
  const X: F = (v) => x0 + ((v - bx) / dx) * s, Y: F = (v) => y0 + H - ((v - by) / dy + o) * s, oy = Y(by), x1 = bx + nx * dx, yb = by - o * dy, yt = by + (ny - o) * dy
  const lines = (k: number, len: number, v: boolean, sub: number) => Array.from({ length: k * sub + 1 }, (_, i) => (sub > 1 && i % sub === 0 ? '' : v ? `M${x0 + (i * s) / sub} ${y0}v${len}` : `M${x0} ${y0 + (i * s) / sub}h${len}`)).join('')
  /** المماس مقصوص على حدود الورقة */
  const tangent = (t: number, f: F) => { const k = slopeAt(f, t, dx / 200), b = f(t) - k * t, xs = [bx, x1, (yt - b) / k, (yb - b) / k].filter((x) => x >= bx - 1e-9 && x <= x1 + 1e-9 && k * x + b >= yb - dy * 1e-6 && k * x + b <= yt + dy * 1e-6).sort((p, q) => p - q), a = xs[0], z = xs[xs.length - 1]; return `M${X(a)} ${Y(k * a + b)}L${X(z)} ${Y(k * z + b)}` }
  const small = s / 5 > 4 ? 5 : 2
  return fig(H0, () => <>
    <path d={lines(nx, H, true, small) + lines(ny, W, false, small)} stroke={C.line} strokeWidth=".6" opacity=".55" fill="none" /><path d={lines(nx, H, true, 1) + lines(ny, W, false, 1)} stroke={C.mut} strokeWidth=".9" opacity=".6" fill="none" />
    <A p={[x0, y0 + H, x0, y0 - 12]} w={1.8} /><A p={[x0, oy, x0 + W + 14, oy]} w={1.8} />
    {g.tg?.map(([t, i = 0]) => <L key={`${t}${i}`} d={tangent(t, g.c[i].f)} c="o" w={1.7} dash="6 4" />)}
    {g.c.map((c, i) => { const [a, b] = c.r ?? [bx, x1]; return <g key={i}><L d={trace(c.f, X, Y, a, b)} c={c.c ?? 'b'} w={2.4} dash={c.dash} />{c.end && <L d={`M${X(b)} ${Y(c.f(b)) - 9}v18`} c={c.c ?? 'b'} w={2.6} />}{c.n && <T x={X(c.n[0])} y={Y(c.n[1])} s={c.n[2]} z={13} b />}</g> })}
    {g.pt?.map(([a, b]) => <circle key={a} cx={X(a)} cy={Y(b)} r="3.2" fill={C.b} />)}
    {sol && g.pr?.map(([a, b, la, lb]) => <g key={a}><L d={`M${x0} ${Y(b)}H${X(a)}V${oy}`} c="r" w={1.5} dash="3 3" /><circle cx={X(a)} cy={Y(b)} r="3.4" fill={C.r} /><T x={X(a)} y={oy + (o ? -6 : 16)} s={la ?? cm(a)} z={12} c="r" b /><T x={x0 - 6} y={Y(b) + 4} s={lb ?? cm(b)} z={12} a="e" c="r" b /></g>)}
    <T x={x0 - 6} y={oy + (o ? 4 : g.b ? 0 : 14)} s={cm(by)} z={12} a="e" />{g.b && <T x={x0} y={oy + 16} s={cm(bx)} z={12} />}
    {!(sol && g.pr?.some((p) => Math.abs(X(p[0]) - X(bx + dx)) < 30)) && <T x={X(bx + dx)} y={oy + (o ? -6 : 16)} s={g.l?.[0] ?? cm(bx + dx)} z={12} />}
    {!(sol && g.pr?.some((p) => Math.abs(Y(p[1]) - Y(by + dy)) < 13)) && <T x={x0 - 6} y={Y(o ? -dy : by + dy) + 4} s={g.l?.[1] ?? cm(o ? -dy : by + dy)} z={12} a="e" />}
    <T x={x0 + 9} y={y0 - 10} s={g.y} z={13} a="s" b /><T x={x0 + W + 14} y={o ? oy - 8 : oy + 16} s={g.x} z={13} a="e" b />
  </>)
}
/** رسم السؤال، ورسم الحل إذا كانت فيه إسقاطات */
export const graphs = (all: Record<string, Gr>): Record<string, Fig> => Object.fromEntries(Object.entries(all).flatMap(([k, g]) => [[k, graph(g)], ...(g.pr ? [[k + '-s', graph(g, true)]] : [])]))
