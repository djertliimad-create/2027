import { graphs, kin, thru, type Gr } from './graph'
import type { Fig } from './kit'

const line = (x0: number, y0: number, x1: number, y1: number) => ({ f: (x: number) => y0 + ((y1 - y0) / (x1 - x0)) * (x - x0), r: [x0, x1] as [number, number], end: true })
/** منحنى يبدأ من y0 وينتهي إلى yf، مع نصفه الحقيقي للإسقاط */
const half = (f: (x: number) => number, y: number, X: number) => { let a = 0, b = X; const up = f(X) > f(0); for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (f(m) < y === up) a = m; else b = m } return (a + b) / 2 }
type K = [number, number, Parameters<typeof kin>[2] | [number, number, number?][]]
const curve = (g: Omit<Gr, 'c' | 'pr'> & { k: K; r?: [number, number]; h?: boolean | string; c?: Gr['c'] }): Gr => {
  const { k, r, h, ...rest } = g, f = Array.isArray(k[2]) ? thru(k[2]) : kin(k[0], k[1], k[2]), X = g.n[0] * g.d[0], m = (k[0] + k[1]) / 2, t = half(f, m, X)
  return { ...rest, c: [{ f, r }, ...(g.c ?? [])], ...(h && { pr: [[t, m, typeof h === 'string' ? h : undefined]] }) }
}
const TBU: [number, number][] = [[0, 0], [200, 2.3], [400, 4.6], [600, 5.98], [800, 6.9], [1000, 7.82], [1200, 8.28], [1400, 8.73], [1600, 8.96], [1800, 9.2], [2000, 9.2]]
/** كل القيم مقروءة على بيانات المواضيع: السلم، المماسات، الخطوط المقاربة وأزمنة نصف التفاعل */
export const GR1: Record<string, Gr> = {
  // مواضيع البكالوريا
  'g-mg': curve({ x: 't (min)', y: 'm(Mg) (mg)', n: [5, 5], d: [2.5, 9], k: [36, 0, { tan: 7.5, at: [9.3, 9] }], r: [0, 9.3], tg: [[0]] }),
  'g-fe': curve({ x: 't (min)', y: 'V(H_2) (mL)', n: [7, 5], d: [10, 50], k: [0, 240, { tan: 11.52 }], tg: [[0]], h: '8' }),
  'g-al': curve({ x: 't (min)', y: '[Al^{3+}] (10^{−2} mol/L)', n: [6, 6], d: [2, 2], k: [0, 10, { tan: 2 }], tg: [[0]], h: '1,4' }),
  'g-ox': curve({ x: 't (min)', y: '[H_2C_2O_4] (mmol/L)', n: [10, 7], d: [4, 1], k: [6, 0, { at: [12, 1.312, -0.149] }], tg: [[12]], h: '5,1' }),
  'g-zn': curve({ x: 't (min)', y: 'V(H_2) (mL)', n: [6, 7], d: [6, 2], k: [0, 12, { tan: 6 }], tg: [[0]], h: '4,2' }),
  'g-thio': curve({ x: 't (s)', y: 'σ (S/m)', n: [8, 6], d: [69, 4.12], k: [20.6, 12.36, { tan: 63.48, half: 48.3 }], tg: [[0]], h: '48' }),
  'g-al16': curve({ x: 't (s)', y: 'V(H_2) (mL)', n: [9, 7], d: [100, 20], k: [0, 129.6, { half: 350 }], r: [0, 800], tg: [[300]], h: '350' }),
  'g-ki18': curve({ x: 't (s)', y: 'x (mmol)', n: [7, 6], d: [10, 1], k: [0, 5, { half: 7 }], r: [0, 60], h: '7' }),
  'g-ki12': curve({ x: 't (s)', y: '[I_2] (mmol/L)', n: [8, 9], d: [100, 1], k: [0, 8, [[0, 0, 0.115], [50, 4, 0.055], [100, 6, 0.02], [200, 7.45], [300, 7.85], [400, 7.97], [700, 8]]], r: [0, 700], tg: [[100]], h: '50' }),
  'g-h2o2': curve({ x: 't (s)', y: 'V_E (mL)', n: [8, 7], d: [100, 4], k: [24.8, 0, { half: 260 }], r: [0, 760], h: '260' }),
  // المعايرة اللونية
  'g-per-l': { x: 'V_E (mL)', y: '[H_2O_2] (mmol/L)', n: [5, 9], d: [4, 10], c: [line(0, 0, 16.8, 84)] },
  'g-per': curve({ x: 't (min)', y: '[H_2O_2] (mmol/L)', n: [7, 9], d: [20, 10], k: [84, 0, { tan: 30, half: 20 }], tg: [[0]], h: '20' }),
  'g-bro': curve({ x: 't (min)', y: 'V_E (mL)', n: [7, 7], d: [7, 7.5], k: [0, 48, [[0, 0, 4.592], [7, 24, 2.4], [14, 36, 1.2], [21, 42], [28, 45], [35, 46.6, 0.18]]], r: [0, 35], tg: [[0], [14]], h: '7' }),
  'g-per2-l': { x: 'x (10^{−4} mol)', y: '[I_2] (10^{−2} mol/L)', n: [6, 6], d: [1, 0.2], c: [line(0, 0, 5, 1)] },
  'g-per2': { x: 't (min)', y: 'x (10^{−4} mol)', n: [6, 6], d: [5, 1], c: [{ f: kin(0, 5, { tan: 10 }), c: 'r', n: [12, 2.9, 'c'] }, { f: kin(0, 5, { tan: 4.6 }), c: 'g', n: [8.6, 3.6, 'b'] }, { f: kin(0, 5, { tan: 1.9 }), n: [1.5, 4.4, 'a'] }], tg: [[0, 0]], pr: [[10 * Math.LN2, 2.5, '7']] },
  'g-thio2': curve({ x: 't (s)', y: '[S_2O_3^{2−}] (mmol/L)', n: [6, 6], d: [1, 10], k: [50, 0, { tan: 2.3, half: 1.7 }], tg: [[0]], h: '1,7' }),
  'g-clo': curve({ x: 't (min)', y: '[ClO^−] (mmol/L)', n: [8, 6], d: [3, 5], k: [25, 0, { tan: 3 }], tg: [[0]], h: '2,1' }),
  // الناقلية
  'g-lac-v': curve({ x: 't (min)', y: 'V(CO_2) (mL)', n: [7, 6], d: [12, 15], k: [0, 72, { tan: 14.4 }], tg: [[0]], h: '10' }),
  'g-lac-c': curve({ x: 't (min)', y: 'σ (mS/m)', n: [6, 6], d: [5, 100], k: [0, 500, { tan: 5 }], tg: [[0]] }),
  'g-tab': { x: 'x (mmol)', y: 'G (mS)', n: [6, 5], d: [1, 40], c: [line(0, 172, 5, 54)] },
  'g-benz': curve({ x: 't (h)', y: 'G (mS)', n: [6, 6], d: [20, 20], k: [0, 100, { tan: 22.2, half: 16 }], tg: [[0]], h: '16' }),
  'g-zni-m': curve({ x: 't (min)', y: 'm(Zn) (g)', n: [6, 5], d: [1, 1], k: [4, 2, { tan: 0.75 }], tg: [[0]], h: '0,5' }),
  'g-zni-n': { x: 'n(Zn) (mmol)', y: 'G (mS)', n: [6, 6], d: [1, 1], c: [{ ...line(3, 5, 5, 0), end: false }] },
  'g-zni-g': curve({ x: 't (min)', y: 'G (mS)', n: [7, 6], d: [0.4, 1], k: [0, 5, { tan: 0.4 }], tg: [[0]] }),
  'g-chalk-m': { x: '[H_3O^+] (mol/L)', y: 'm (g)', n: [6, 8], d: [0.005, 0.04], c: [line(0, 0.07, 0.02, 0.27)] },
  'g-chalk': curve({ x: 't (min)', y: 'σ (mS/m)', n: [10, 7], d: [1, 150], k: [852, 272, { tan: 2.04 }], tg: [[0]], h: '1,4' }),
  'g-alu-x': { x: 'x (mmol)', y: 'σ (S/m)', n: [6, 6], d: [0.2, 0.1], c: [line(0, 0.51, 1, 0.163)] },
  'g-alu-v': { x: '−d[H_3O^+]/dt (mmol·L^{−1}·min^{−1})', y: 'v (mmol/min)', n: [7, 6], d: [0.1, 0.01], c: [line(0, 0, 0.6, 0.05)] },
  'g-alu': curve({ x: 't (min)', y: 'σ_0−σ (S/m)', n: [10, 7], d: [10, 0.058], k: [0, 0.3468, { tan: 20, at: [10, 0.1291] }], tg: [[10]] }),
  'g-ace-x': { x: 'x (mmol)', y: 'σ (S/m)', n: [5, 6], d: [0.25, 0.05], c: [line(0, 0.25, 1, 0.09)] },
  'g-ace': curve({ x: 't (s)', y: 'σ (S/m)', n: [8, 6], d: [16, 0.05], k: [0.25, 0.09, { tan: 15.36, half: 9.6 }], tg: [[0]], h: '9,6' }),
  'g-ace4': curve({ x: 't (min)', y: 'σ (S/m)', n: [6, 6], d: [4, 0.05], k: [0.25, 0.09, { at: [4, 0.1727, -0.01308] }], tg: [[4]], h: '4,2' }),
  'g-tbu': { x: 't (s)', y: 'x (mmol)', n: [10, 10], d: [200, 1], c: [{ f: thru(TBU) }], pt: TBU, pr: [[400, 4.6]] },
  // ضغط غاز
  'g-znp-x': { x: 'P (10^5 Pa)', y: 'x (mol)', n: [6, 5], d: [0.4, 0.02], c: [line(0, 0, 2, 0.08)] },
  'g-znp': curve({ x: 't (min)', y: 'P (10^5 Pa)', n: [9, 6], d: [4, 0.4], k: [0, 2, { half: 4.387 }], tg: [[4], [12]], h: '4,4' }),
  'g-bic-y': { x: 'P (kPa)', y: 'y (mol/L)', n: [6, 4], d: [5, 0.25], c: [line(0, 0.75, 27.5, 0.375)] },
  'g-bic': curve({ x: 't (s)', y: 'P (kPa)', n: [6, 4], d: [100, 10], k: [0, 27.5, { at: [100, 20, 0.1] }], tg: [[100]], h: '54' }),
  'g-dec-p': { x: 'x (mmol)', y: 'P (kPa)', n: [6, 6], d: [1, 10], c: [line(0, 0, 5, 58)] },
  'g-dec': curve({ x: 't (min)', y: '[H_2O_2] (mol/L)', n: [6, 6], d: [2, 0.05], k: [0.25, 0, { tan: 5.8, half: 4 }], tg: [[0]], h: '4' }),
  'g-cof': curve({ x: 't (s)', y: 'P (hPa)', n: [7, 7], d: [50, 25], k: [0, 160, { at: [50, 87.5, 1.15] }], r: [0, 300], tg: [[50]], h: '44' }),
  'g-cal-m': { x: 'm (g)', y: 'P (10^5 Pa)', n: [5, 7], d: [2, 0.325], c: [{ ...line(2, 1.95, 8, 0), end: false }] },
  'g-cal': curve({ x: 't (s)', y: 'P (10^5 Pa)', n: [6, 7], d: [30, 0.325], k: [0, 1.95, { tan: 30 }], tg: [[0]], h: '21' }),
  'g-cos': curve({ x: 't (s)', y: 'P_T (kPa)', n: [8, 7], d: [20, 50], k: [100, 295, [[0, 100, 8.333], [20, 197.5, 3.1], [40, 243], [60, 267], [90, 285.5], [120, 292.5], [160, 295]]], tg: [[0]], h: '20' }),
  'g-dm': { x: 't (s)', y: 'dm/dt (mg/s)', n: [7, 6], d: [200, 5], o: 5, c: [{ f: (t) => -22.5 * Math.exp(-t / 266.7) }] },
  'g-cal40': curve({ x: 't (s)', y: 'P (10^4 Pa)', n: [8, 6], d: [20, 5], k: [10, 25.6, { tan: 31.2 }], tg: [[0]], h: '22' }),
}
export const G1: Record<string, Fig> = graphs(GR1)
