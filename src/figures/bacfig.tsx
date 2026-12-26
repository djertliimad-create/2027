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
