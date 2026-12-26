import { graphs, thru, type Gr } from './graph'
import type { Fig } from './kit'

type F = (x: number) => number
export interface Tit { kind: 'a' | 'b'; /** حمض قوي: قيمة سالبة، أساس قوي: 30 */ pKa: number; c: number; v0: number; t: number; w?: number }
/** pH مزيج المعايرة من انحفاظ الشحنة: v0 من المحلول المعايَر تركيزه c، و v من المعايِر القوي تركيزه t، و w من الماء (mL) */
export function tit({ kind, pKa, c, v0, t, w = 0 }: Tit, v: number) {
  const Ka = 10 ** -pKa, Vt = v0 + v + w, C = (c * v0) / Vt, N = (t * v) / Vt; let lo = 0, hi = 14
  for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2, h = 10 ** -m, oh = 1e-14 / h, q = kind === 'b' ? h + (C * h) / (h + Ka) - N - oh : h + N - (C * Ka) / (h + Ka) - oh; if (q > 0) lo = m; else hi = m }
  return (lo + hi) / 2
}
const line = (x0: number, y0: number, x1: number, y1: number) => ({ f: (x: number) => y0 + ((y1 - y0) / (x1 - x0)) * (x - x0), r: [x0, x1] as [number, number] })
/** يقسم المنحنى حول التكافؤ حتى تُرسم القفزة بدقة */
export const cut = (f: F, ve: number, end: number, c?: 'r' | 'o' | 'g') => ([[0, ve * 0.96], [ve * 0.96, ve * 1.04], [ve * 1.04, end]] as [number, number][]).map((r) => ({ f, r, c }))
const T = (k: Tit): F => (v) => tit(k, v)
/** جدول القياسات في درس المعايرة الـ pH مترية */
export const TAB: [number, number][] = [[0, 3.14], [1, 3.75], [2, 4.07], [3, 4.29], [4, 4.47], [5, 4.65], [6, 4.82], [7, 5.01], [8, 5.23], [9, 5.6], [9.5, 5.87], [10, 6.43], [10.5, 9.85], [11, 10.81], [12, 11.45], [13, 11.7], [14, 11.83], [15, 11.92]]
const strong: Tit = { kind: 'a', pKa: -5, c: 0.05, v0: 20, t: 0.1 }, wk: Tit = { kind: 'a', pKa: 4.8, c: 0.05, v0: 20, t: 0.1 }
/** بيانات تمارين الوحدة 4: قيم الجداول كما وردت، والبقية محسوبة من التراكيز المذكورة في النص */
export const GR4: Record<string, Gr> = {
  // ثابت التوازن والصفة الغالبة
  'g-h-line': { x: '1/C (L/mol)', y: 'τ_f²/(1 − τ_f)  (10^{−3})', n: [6, 5], d: [200, 4], c: [line(0, 0, 1000, 16)], pt: [[100, 1.6], [200, 3.2], [500, 8], [1000, 16]] },
  'g-k-log': { x: 'log([A^−]/[AH])', y: 'pH', n: [5, 7], d: [0.5, 1], c: [line(0, 4.2, 2, 6.2)], pt: [[0.5, 4.7], [1, 5.2], [1.5, 5.7], [2, 6.2]] },
  'g-k-pred': { x: 'pH', y: '%', n: [8, 5], d: [1, 20], c: [{ f: (p) => 100 / (1 + 10 ** (p - 4.5)), c: 'r', n: [1.2, 88, '(1)'] }, { f: (p) => 100 / (1 + 10 ** (4.5 - p)), n: [7.2, 88, '(2)'] }], pr: [[4.5, 50]] },
  // المعايرة
  'g-t-tab': { x: 'V_b (mL)', y: 'pH', n: [8, 7], d: [2, 2], c: [{ f: thru(TAB), r: [0, 10], }, { f: thru(TAB), r: [10, 10.5] }, { f: thru(TAB), r: [10.5, 15] }], pt: TAB, pr: [[10.2, 8.8], [5.1, 4.7]] },
  'g-t-ss': { x: 'V_b (mL)', y: 'pH', n: [8, 7], d: [2, 2], c: cut(T(strong), 10, 16), pr: [[10, 7]] },
  'g-t-two': { x: 'V_b (mL)', y: 'pH', n: [8, 7], d: [2, 2], c: [...cut(T(strong), 10, 16).map((c, i) => (i ? c : { ...c, n: [2.6, 0.7, '(2)'] as [number, number, string] })), ...cut(T(wk), 10, 16, 'r').map((c, i) => (i ? c : { ...c, n: [2.6, 5.4, '(1)'] as [number, number, string] }))], pr: [[5, 4.8]] },
  'g-t-bs': { x: 'V_a (mL)', y: 'pH', n: [7, 7], d: [2, 2], c: cut(T({ kind: 'b', pKa: 30, c: 0.048, v0: 20, t: 0.1 }), 9.6, 14), pr: [[9.6, 7]] },
  'g-t-nh3': { x: 'V_a (mL)', y: 'pH', n: [8, 6], d: [2, 2], c: cut(T({ kind: 'b', pKa: 9.2, c: 11 / 1500, v0: 15, t: 0.01 }), 11, 16), pr: [[5.5, 9.2], [11, 5.8]] },
  'g-t-lac': { x: 'V_b (mL)', y: 'pH', n: [8, 7], d: [3, 2], c: cut(T({ kind: 'a', pKa: 3.9, c: 0.015, v0: 100, t: 0.1 }), 15, 24), pr: [[7.5, 3.9], [15, 8]] },
  'g-t-cond': { x: 'V_b (mL)', y: 'σ (S/m)', n: [8, 5], d: [2, 0.1], c: [line(0, 0.426, 10, 0.126), { ...line(10, 0.126, 16, 0.2754), c: 'r' }], pr: [[10, 0.126]] },
}
export const G4: Record<string, Fig> = graphs(GR4)
