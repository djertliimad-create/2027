import { A, Arc, C, Dot, Hatch, L, T, fig, plot, type Fig } from './kit'

const { cos, sin, PI } = Math, w = 2 * PI
const zig = (x0: number, x1: number, y: number, n = 9) => { const k = (x1 - x0 - 20) / n; return `M${x0} ${y}h10` + Array.from({ length: n }, (_, i) => `l${k / 2} ${i % 2 ? 9 : -9}l${k / 2} ${i % 2 ? -9 : 9}`).join('') + 'h10' }
/** الاهتزازات (إضافة خارج الملخص المرجعي) */
export const U7: Record<string, Fig> = {
  'osc-spring': fig(150, () => <><L d="M26 40V112" w={2.4} />{[0, 1, 2, 3, 4, 5, 6].map((i) => <L key={i} d={`M26 ${46 + i * 10}l-7 6`} c="mut" w={1} />)}<Hatch x={26} y={112} w={282} /><L d={zig(26, 176, 94)} w={1.7} /><rect x="176" y="76" width="42" height="36" rx="4" fill={C.fill} stroke={C.ink} strokeWidth="1.6" /><T x={197} y={99} s="m" b />
    <L d="M150 112V58" c="mut" dash w={1.2} /><T x={150} y={52} s="O" z={12} c="mut" /><A p={[197, 94, 128, 94]} c="b" w={2.6} l="→T" dx={-2} dy={-9} /><A p={[150, 132, 197, 132]} c="o" w={1.6} l="x > 0" dx={26} dy={4} /><A p={[232, 60, 300, 60]} w={1.5} l="x" dx={-4} dy={-7} /><T x={96} y={74} s="k" c="mut" /></>),
  'osc-pend': fig(206, () => { const t = 0.5, ox = 150, oy = 24, r = 118, x = ox + r * sin(t), y = oy + r * cos(t); return <><Hatch x={104} y={oy} w={92} /><L d={`M${ox} ${oy}V${oy + r + 24}`} c="mut" dash w={1.2} /><L d={`M${ox} ${oy}L${x} ${y}`} /><path d={`M${ox - r * sin(t)} ${y}A${r} ${r} 0 0 0 ${x} ${y}`} stroke={C.mut} strokeDasharray="3 4" fill="none" /><Arc x={ox} y={oy} r={38} a0={-90} a1={-90 + (t * 180) / PI} l="θ" /><T x={ox + 28} y={oy + 34} s="ℓ" a="s" /><Dot x={x} y={y} r={8} c="ink" /><A p={[x, y, x, y + 54]} c="g" w={2.6} l="→P" dx={16} dy={-4} /><A p={[x, y, x - 46 * sin(t), y - 46 * cos(t)]} c="b" w={2.6} l="→T" dx={17} dy={0} /></> }),
  'osc-free': plot({ x: 't', y: 'x', X: [0, 2.3], Y: [-1.25, 1.35], h: 190, c: [{ f: (t) => cos(w * t) }], as: [[1], [-1]], xm: [[1, 'T_0', 'o', 10], [2, '2T_0', 'o', 10]], ym: [[1, 'X_m'], [-1, '−X_m']], pr: [[1, 1], [2, 1]] }),
  'osc-pseudo': plot({ x: 't', y: 'x', X: [0, 4.4], Y: [-1.1, 1.3], h: 190, c: [{ f: (t) => Math.exp(-0.42 * t) * cos(w * t) }, { f: (t) => Math.exp(-0.42 * t), c: 'o', d: true }, { f: (t) => -Math.exp(-0.42 * t), c: 'o', d: true }], xm: [[1, 'T', 'ink', 9], [2, '2T', 'ink', 11]], ym: [[1, 'X_m']] }),
  'osc-aper': plot({ x: 't', y: 'x', X: [0, 4.4], Y: [-0.35, 1.3], h: 170, c: [{ f: (t) => (1 + 2.2 * t) * Math.exp(-2.2 * t) }], ym: [[1, 'X_m']] }),
  'osc-ener': plot({ x: 't', y: 'E', X: [0, 1.65], Y: [0, 1.3], h: 190, c: [{ f: () => 1, c: 'r' }, { f: (t) => cos(w * t) ** 2, c: 'b' }, { f: (t) => sin(w * t) ** 2, c: 'g' }], xm: [[0.5, 'T_0/2'], [1, 'T_0']], tx: [[0.05, 1.08, 'E = ثابتة', 's', 'r'], [0.5, 0.55, 'E_{pe}', 'm', 'b'], [0.25, 0.55, 'E_c', 'm', 'g']] }),
  'osc-t2': plot({ x: 'ℓ', y: 'T_0²', X: [0, 1.15], Y: [0, 1.25], h: 176, c: [{ f: (l) => l, r: [0, 1.1] }], tri: [[0.35, 0.35, 0.85, 0.85, '', '4π²/g']] }),
}
