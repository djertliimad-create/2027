import { graphs, thru, type Gr } from './graph'
import type { Fig } from './kit'
import { ex, line, ph } from './bacfig'

/** بكالوريا 2015 */
const mn: [number, number, number?][] = [[0, 100, -0.5], [1, 98, -3], [2, 92, -16], [3, 60], [4, 30], [5, 12], [6, 5], [7, 3]]
const est: [number, number, number?][] = [[0, 0, 0.017], [60, 0.6], [120, 0.81], [180, 0.88], [240, 0.92], [300, 0.93], [360, 0.94], [420, 0.94]]
const pts = (a: [number, number, number?][]) => a.map(([x, y]) => [x, y] as [number, number])
export const GB15: Record<string, Gr> = {
  'g-15-mn': { x: 't (min)', y: '[MnO_4^-] (10⁻³ mol/L)', n: [8, 6], d: [1, 20], c: [{ f: thru(mn), r: [0, 7] }], tg: [[2]], pt: pts(mn) },
  'g-15-rc': { x: 't (ms)', y: 'u_C (V)', n: [8, 5], d: [5, 0.5], c: [{ f: ex(0, 2, 6) }] },
  'g-15-benz': { x: 'V_b (mL)', y: 'pH', n: [8, 7], d: [4, 2], c: ph({ kind: 'a', pKa: 4.2, c: 0.1, v0: 20, t: 0.1 }, 20, 28) },
  'g-15-lg': { x: 'log([A^-]/[AH])', y: 'pH', n: [6, 4], d: [1, 2], b: [-3, 0], c: [line(-2, 2.2, 2, 6.2)] },
  'g-15-dis': { x: 't (ms)', y: 'u_C (V)', n: [7, 4], d: [100, 4], c: [{ f: ex(12, 0, 90), c: 'r' }] },
  'g-15-ch': { x: 't (s)', y: 'u_C (V)', n: [7, 4], d: [0.2, 4], c: [{ f: ex(0, 12, 0.2) }] },
  'g-15-lna': { x: 't (jours)', y: 'ln A', n: [7, 6], d: [40, 7.2], c: [line(0, 36, 260, 12.6)] },
  'g-15-est': { x: 't (min)', y: 'n (mol)', n: [8, 6], d: [60, 0.2], c: [{ f: thru(est), r: [0, 420], c: 'g' }], pt: pts(est) },
  'g-15-v': { x: 't (s)', y: 'v (m/s)', n: [7, 6], d: [0.2, 0.5], c: [{ f: ex(0, 2, 0.2) }] },
  'g-15-ub': { x: 't (ms)', y: 'u_b (V)', n: [7, 7], d: [25, 1], c: [{ f: ex(6, 1.5, 25) }], tg: [[0]] },
  'g-15-v2': { x: 't² (s²)', y: 'v² (m²/s²)', n: [6, 10], d: [0.25, 25], c: [{ ...line(0, 100, 1.25, 225), end: true }] },
  'g-15-re': { x: 't (jours)', y: 'A (10⁹ Bq)', n: [6, 5], d: [5, 1], c: [{ f: ex(4, 0, 5.049), c: 'r' }] },
  'g-15-ln': { x: 't (ms)', y: 'ln(E-u_C)', n: [8, 4], d: [0.25, 0.5], c: [line(0, 1.5, 1.5, 0)] },
  'g-15-ab': { x: 't (s)', y: 'v (m/s)', n: [5, 5], d: [0.5, 1], c: [line(0, 2, 0.5, 4.5, { n: [0.62, 4.2, '①'] }), line(0, 2, 2, 0, { c: 'r', n: [1.4, 1.1, '②'] })] },
}
export const B15: Record<string, Fig> = { ...graphs(GB15) }
