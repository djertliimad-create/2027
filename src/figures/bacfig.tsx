import { A, C, Circ, L, T, fig, type Col, type El, type Fig, type Loop } from './kit'
import { cut, tit, type Tit } from './g4'

/** أدوات مشتركة لرسوم تمارين مواضيع البكالوريا */
export type F = (x: number) => number
/** مستقيم بين نقطتين */
export const line = (x0: number, y0: number, x1: number, y1: number, o: { c?: Col; n?: [number, number, string]; dash?: boolean } = {}) => ({ f: (x: number) => y0 + ((y1 - y0) / (x1 - x0)) * (x - x0), r: [x0, x1] as [number, number], ...o })
/** أسية من a إلى b بثابت زمن tau */
export const ex = (a: number, b: number, tau: number): F => (t) => b + (a - b) * Math.exp(-t / tau)
/** تناقص نصف عمره h */
export const half = (y0: number, h: number): F => (t) => y0 * 2 ** (-t / h)
/** منحنى معايرة pH مترية محسوب من التراكيز */
export const ph = (k: Tit, ve: number, end: number, c?: 'r' | 'o' | 'g') => cut((v) => tit(k, v), ve, end, c)
/** دارة متسلسلة بمولد في اليسار */
export const loop = (p: Loop, h = 196): Fig => fig(h, () => <Circ {...p} />)
export const E: El = { k: 'E', l: 'E', pol: true }
export const wire = (d: string, c: Col = 'ink') => <L d={d} c={c} w={1.8} />
export const box = (x: number, y: number, s: string, w = 30, h = 44) => <g><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="3" fill={C.bg} stroke={C.ink} strokeWidth="1.8" /><T x={x} y={y + 5} s={s} b /></g>
/** مخطط مستويات الطاقة: [الارتفاع، التسمية، المحتوى]، والأسهم [من، إلى، التسمية، الفاصلة] */
export const levels = (ls: [number, string, string][], as: [number, number, string, number, Col?][], h = 200, y = 'E'): Fig => fig(h, () => <>
  <A p={[52, h - 10, 52, 12]} w={1.6} /><T x={60} y={18} s={y} a="s" b z={12.5} />
  {ls.map(([v, n, t]) => <g key={n}><L d={`M52 ${v}H300`} w={2} /><T x={46} y={v + 4} s={n} a="e" z={12.5} b /><T x={62} y={v - 7} s={t} a="s" z={12.5} /></g>)}
  {as.map(([a, b, t, x, c = 'o']) => <A key={t} p={[x, a, x, b]} c={c} l={t} mid dx={8} dy={4} a="s" z={12.5} />)}</>)
/** نقاط على المخطط (N, Z): أول تدريجة z0 و n0، وعدد التدريجات، والأنوية، ونوع التفكك */
export const nzp = (z0: number, n0: number, cols: number, rows: number, pts: [number, number, string, Col][], kind: string): Fig => fig(rows * 34 + 82, () => { const y0 = rows * 34 + 40, x = (z: number) => 84 + (z - z0) * 46, y = (n: number) => y0 - (n - n0) * 34
  return <>
    {Array.from({ length: cols + 1 }, (_, i) => <g key={i}><L d={`M${x(z0 + i)} ${y(n0)}V${y(n0 + rows)}`} c="line" w={1.1} /><T x={x(z0 + i)} y={y0 + 18} s={String(z0 + i)} z={12} /></g>)}{Array.from({ length: rows + 1 }, (_, i) => <g key={i}><L d={`M${x(z0)} ${y(n0 + i)}H${x(z0 + cols)}`} c="line" w={1.1} /><T x={x(z0) - 8} y={y(n0 + i) + 4} s={String(n0 + i)} a="e" z={12} /></g>)}
    <A p={[x(z0), y0, x(z0), y(n0 + rows) - 18]} w={1.7} /><A p={[x(z0), y0, x(z0 + cols) + 18, y0]} w={1.7} /><T x={x(z0) + 12} y={y(n0 + rows) - 10} s="N" b /><T x={x(z0 + cols) + 26} y={y0 + 5} s="Z" b />
    {pts.slice(1).map((p, i) => { const a = pts[i], X1 = x(a[0]), Y1 = y(a[1]), X2 = x(p[0]), Y2 = y(p[1]), l = Math.hypot(X2 - X1, Y2 - Y1), u = 7 / l; return <A key={i} p={[X1 + (X2 - X1) * u, Y1 + (Y2 - Y1) * u, X2 - (X2 - X1) * u, Y2 - (Y2 - Y1) * u]} c="r" w={2} l={kind} mid dx={12} dy={-4} a="s" z={12.5} /> })}
    {pts.map(([z, n, s, c], i) => <g key={s}><circle cx={x(z)} cy={y(n)} r="4.5" fill={C[c]} />{i ? <T x={x(z) + 9} y={y(n) + 5} s={s} b c={c} a="s" /> : <T x={x(z) - 9} y={y(n) - 8} s={s} b c={c} a="e" />}</g>)}
  </> })
