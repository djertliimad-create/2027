import { graphs, type Gr } from './graph'
import { A, C, Dot, Elem, L, T, fig, type Col, type Fig } from './kit'
import { E, ex, line, loop, ph } from './bacfig'

/** بكالوريا 2021 */
export const GB21: Record<string, Gr> = {
  'g-21-lac': { x: 't (s)', y: 'x (mmol)', n: [7, 5], d: [66, 0.5], c: [{ f: ex(0, 2, 66) }], tg: [[0], [200]] },
  'g-21-q': { x: 't (s)', y: 'q (10⁻⁴ C)', n: [6, 5], d: [0.5, 1.5], c: [{ f: ex(0, 6, 0.5) }, { f: () => 6, c: 'mut', dash: true }], tg: [[0]] },
  'g-21-i': { x: 't (ms)', y: 'i (mA)', n: [6, 6], d: [10, 40], c: [{ f: ex(0, 200, 10), c: 'r' }, { f: () => 200, c: 'mut', dash: true }], tg: [[0]] },
  'g-21-benz': { x: 'V_B (mL)', y: 'pH', n: [12, 6], d: [2, 2], c: ph({ kind: 'a', pKa: 4.2, c: 0.018, v0: 10, t: 0.01 }, 18, 24) },
  'g-21-sun': { x: 't (s)', y: 'u_C (V)', n: [6, 4], d: [0.1, 1], c: [line(0, 0, 0.27, 2.7), line(0.27, 2.7, 0.6, 2.7)] },
  'g-21-lamp': { x: 't (s)', y: 'u_C (V)', n: [7, 6], d: [20, 0.5], c: [{ f: ex(2.7, 0, 20) }], pr: [[20, 0.993, ' ', '1']] },
  'g-21-i2': { x: 't (min)', y: 'n(I₂) (10⁻² mmol)', n: [7, 7], d: [3, 6.5], c: [{ f: (t) => 39 * (1 - 2 ** (-t / 3)) }], tg: [[0], [9]] },
  'g-21-ln': { x: 't (j)', y: 'ln(N/N₀)', n: [6, 7], d: [0.5, 0.0433], o: 6, c: [line(0, 0, 3, -0.2598)] },
  'g-21-uc': { x: 't (ms)', y: 'u_C (V)', n: [7, 6], d: [0.6, 1.8], c: [{ f: ex(0, 9, 0.6) }, { f: () => 9, c: 'mut', dash: true }], tg: [[0]] },
  'g-21-uc2': { x: 't (ms)', y: 'u_C (V)', n: [7, 6], d: [0.6, 1.8], c: [{ f: ex(0, 9, 0.6), n: [0.75, 7.4, 'R'] }, { f: ex(0, 9, 1.2), c: 'r', n: [2.1, 6, "R'"] }] },
  'g-21-vz': { x: 't (s)', y: 'v_z (m/s)', n: [6, 6], d: [0.16, 0.313], c: [{ f: ex(0, 1.565, 0.16) }, { f: () => 1.565, c: 'mut', dash: true }], tg: [[0]] },
}
const S = 1, cells: [number, string, string, number?][][] = [
  [[82, 'Pb-212', 'β⁻'], [83, 'Bi-213', 'β⁻'], [84, 'Po-214', 'α']], [[82, 'Pb-211', 'β⁻'], [83, 'Bi-212', 'β⁻'], [84, 'Po-213', 'α']],
  [[82, 'Pb-210', 'β⁻'], [83, 'Bi-211', 'α'], [84, 'Po-212', 'α']], [[82, 'Pb-209', 'β⁻'], [83, 'Bi-210', 'β⁻'], [84, 'Po-211', 'α']],
  [[82, 'Pb-208', '', S], [83, 'Bi-209', '', S], [84, 'Po-210', 'α']], [[82, 'Pb-207', '', S], [83, 'Bi-208', ''], [84, 'Po-209', 'α']], [[82, 'Pb-206', '', S], [83, 'Bi-207', ''], [84, 'Po-208', 'α']]]
export const B21: Record<string, Fig> = {
  ...graphs(GB21),
  'fbd-21-bag': fig(204, () => { const G: [number, number] = [150, 88]; return <>
    <L d="M24 108H300" c="ink" w={2} /><path d="M118 72h64v28h-64z" fill={C.fill} stroke={C.ink} strokeWidth="1.5" /><circle cx={130} cy={104} r={4} fill={C.mut} /><circle cx={170} cy={104} r={4} fill={C.mut} />
    <A p={[G[0], G[1], G[0], G[1] + 90]} c="r" l="→P" dx={-14} dy={-2} /><A p={[G[0], G[1], G[0], G[1] - 37]} c="g" l="→R" dx={-14} dy={8} />
    <A p={[G[0], G[1], G[0] + 30.5, G[1] - 52.8]} c="b" l="→F" dx={14} dy={6} /><A p={[G[0], G[1], G[0] - 30, G[1]]} c="o" l="→f" dx={-10} dy={-10} />
    <L d={`M${G[0]} ${G[1]}H292`} c="mut" w={1} dash="4 3" /><T x={292} y={G[1] - 6} s="x" c="mut" /><T x={186} y={G[1] - 7} s="60°" z={12} a="s" /><Dot x={G[0]} y={G[1]} />
  </> }),
  'nz-21': fig(270, () => { const x = (z: number) => 74 + (z - 82) * 68, y = (r: number) => 24 + r * 29
    return <>{cells.map((row, r) => <g key={r}><T x={64} y={y(r) + 19} s={String(130 - r)} a="e" z={12} />{row.map(([z, n, m, s]) => { const c: Col = m === 'α' ? 'o' : 'b'; return <g key={n}><rect x={x(z)} y={y(r)} width="68" height="29" fill={s ? C.g : C.bg} fillOpacity={s ? 0.22 : 1} stroke={C.mut} strokeWidth="1" /><T x={x(z) + 8} y={y(r) + 19} s={n} a="s" z={12.5} b /><T x={x(z) + 60} y={y(r) + 19} s={m} a="e" z={12.5} c={c} b /></g> })}</g>)}
      <A p={[74, y(7), 74, 8]} w={1.7} /><A p={[74, y(7), 300, y(7)]} w={1.7} /><T x={62} y={16} s="N" b /><T x={300} y={y(7) + 18} s="Z" b />{[82, 83, 84].map((z) => <T key={z} x={x(z) + 34} y={y(7) + 18} s={String(z)} z={12} />)}</> }),
  'c-21-two': fig(214, () => <>
    <L d="M50 40V178M50 40H236M50 110H206M50 178H236M236 40V84M236 136V178" c="ink" w={1.8} /><Dot x={236} y={84} /><Dot x={236} y={136} /><Dot x={206} y={110} /><L d="M206 110L232 92" c="ink" w={2.4} />
    <T x={250} y={82} s="1" b /><T x={250} y={146} s="2" b /><T x={214} y={128} s="K" b z={13} />
    <Elem x={104} y={40} e={{ k: 'R', l: 'R_1', s: -1 }} /><Elem x={176} y={40} e={{ k: 'C', l: 'C', s: -1 }} /><Elem x={128} y={110} e={{ k: 'E', l: 'E', s: -1 }} /><T x={150} y={104} s="+" z={13} /><Elem x={104} y={178} e={{ k: 'L', l: '(L, r)' }} /><Elem x={184} y={178} e={{ k: 'R', l: 'R_2' }} />
  </>),
  'c-21-rc': loop({ t: [{ k: 'K', l: 'K' }], r: [{ k: 'C', l: 'C', u: 'u_C' }], b: [{ k: 'R', l: 'R' }], l: [E], i: 'i', box: [62, 46, 240, 150], taps: [[240, 60, 'Y', 40, -14], [240, 150, 'gnd', 0, 22]] }),
  'sk-21-boule': fig(170, () => <>
    <A p={[40, 134, 308, 134]} w={1.6} /><A p={[40, 134, 40, 16]} w={1.6} /><T x={304} y={152} s="x" b /><T x={28} y={22} s="y" b /><T x={30} y={150} s="O" b />
    <circle cx="40" cy="92" r="5" fill={C.r} /><T x={26} y={96} s="A" b /><L d="M40 92Q132 -22 232 134" c="b" w={2.2} dash="6 4" /><A p={[40, 92, 70, 56]} c="g" w={2.3} /><T x={82} y={60} s="v_0" c="g" b a="s" /><L d="M40 92H92" c="mut" w={1.3} dash="4 3" /><T x={68} y={86} s="α" z={13} />
    <circle cx="232" cy="134" r="3.6" fill={C.ink} /><circle cx="258" cy="129" r="5" fill={C.r} /><circle cx="280" cy="130" r="4" fill={C.o} /><T x={230} y={152} s="B" b /><T x={258} y={152} s="C" b /><T x={281} y={152} s="D" b />
  </>),
}
