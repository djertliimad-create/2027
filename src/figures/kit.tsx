import type { ReactNode } from 'react'
import { isArabic } from '../lib/bidi'

/** أدوات الرسم المشتركة: كل رسوم الدروس SVG أصلية تتبع ألوان الواجهة الفاتحة والداكنة. */
export const C = { ink: 'var(--ink)', mut: 'var(--mut)', line: 'var(--axis)', bg: 'var(--panel)', fill: 'var(--fill)', b: 'var(--s1)', o: 'var(--s2)', g: 'var(--s3)', r: 'var(--s4)', p: 'var(--s5)', w: 'var(--water)' }
export type Col = keyof typeof C
export interface Fig { w: number; h: number; el: () => ReactNode }
export const fig = (h: number, el: () => ReactNode, w = 320): Fig => ({ w, h, el })
type An = 's' | 'm' | 'e'

/* ---------- النص: x_{max} دليل سفلي، Cu^{2+} دليل علوي، →F شعاع، \n سطر جديد ---------- */
const MARK = /([_^])(?:\{([^}]*)\}|(.))/g
export const plain = (s: string) => s.replace(MARK, (_, __, a, b) => a ?? b)
const wide = (s: string, z: number) => { let w = 0; const base = s.replace(MARK, (_, __, a, b) => { w += (a ?? b).length * z * 0.42; return '' }); return w + base.length * z * 0.6 }
/** يعزل كل مقطع غير عربي (مع أدلته) حتى يبقى ترتيبه من اليسار داخل الجملة العربية */
export function iso(s: string) {
  let out = '', i = 0
  while (i < s.length) {
    if (/[\u0600-\u06ff\s()،:؟=]/.test(s[i])) { out += s[i++]; continue }
    let j = i, open = 0, lastOpen = -1
    for (; j < s.length && !/[\u0600-\u06ff]/.test(s[j]); j++) { if (s[j] === '(') { if (!open++) lastOpen = j } else if (s[j] === ')' && --open < 0) break }
    if (open > 0) j = lastOpen
    const run = s.slice(i, j).replace(/[\s:=]+$/, '')
    out += `\u2066${run}\u2069`; i += run.length
  }
  return out
}
function Line({ s, z }: { s: string; z: number }) {
  const out: ReactNode[] = []; let at = 0, off = 0, k = 0
  const put = (t: string, to: number, small: boolean) => { if (!t) return; out.push(<tspan key={k++} dy={to - off || undefined} fontSize={small ? z * 0.72 : undefined}>{t}</tspan>); off = to }
  for (const m of s.matchAll(MARK)) { put(s.slice(at, m.index), 0, false); put(m[2] ?? m[3], m[1] === '_' ? z * 0.26 : -z * 0.38, true); at = m.index + m[0].length }
  put(s.slice(at), 0, false)
  return <>{out}</>
}
export function T({ x, y, s, a = 'm', c = 'ink', z = 13, b, nh }: { x: number; y: number; s: string; a?: An; c?: Col; z?: number; b?: boolean; nh?: boolean }) {
  const ar = isArabic(s), vec = s.startsWith('→'), body = vec ? s.slice(1) : s, anchor = a === 'm' ? 'middle' : (a === 's') !== ar ? 'start' : 'end'
  const w = vec ? wide(body, z) : 0, x0 = a === 'm' ? x - w / 2 : a === 's' ? x : x - w, base = vec ? wide(body.split(/[_^/]/)[0], z) : 0
  return <g className={nh ? 'nh' : undefined}>
    {body.split(/\\+n|\n/).map((l, i) => <text key={i} x={x} y={y + i * z * 1.3} fontSize={z} fontWeight={b ? 600 : undefined} textAnchor={anchor} direction={ar ? 'rtl' : 'ltr'} fill={C[c]}><Line s={ar ? iso(l) : l} z={z} /></text>)}
    {vec && <path d={`M${x0} ${y - z * 0.92}h${base}m-3.5 -2.6l3.5 2.6l-3.5 2.6`} stroke={C[c]} strokeWidth="1.2" fill="none" />}
  </g>
}

/* ---------- خطوط وأسهم ---------- */
export const L = ({ d, c = 'ink', w = 1.6, dash, f = 'none', o }: { d: string; c?: Col; w?: number; dash?: string | boolean; f?: string; o?: number }) => <path d={d} stroke={C[c]} strokeWidth={w} strokeDasharray={dash === true ? '4 4' : dash || undefined} fill={f} opacity={o} strokeLinejoin="round" strokeLinecap="round" />
const head = (x: number, y: number, a: number, n = 8) => { const p = (t: number) => `${(x - n * Math.cos(a + t)).toFixed(1)} ${(y - n * Math.sin(a + t)).toFixed(1)}`; return `M${x} ${y}L${p(0.42)}L${p(-0.42)}Z` }
/** سهم؛ l التسمية، و dx/dy إزاحتها عن رأسه (أو عن وسطه إذا mid) */
export function A({ p, c = 'ink', w = 2, l, dx = 0, dy = -6, a, two, dash, mid, z, n }: { p: [number, number, number, number]; c?: Col; w?: number; l?: string; dx?: number; dy?: number; a?: An; two?: boolean; dash?: boolean; mid?: boolean; z?: number; n?: number }) {
  const [x1, y1, x2, y2] = p, t = Math.atan2(y2 - y1, x2 - x1), k = n ?? (w < 1.6 ? 6 : 8), ex = x2 - Math.cos(t) * k * 0.7, ey = y2 - Math.sin(t) * k * 0.7, sx = two ? x1 + Math.cos(t) * k * 0.7 : x1, sy = two ? y1 + Math.sin(t) * k * 0.7 : y1
  return <g><path d={`M${sx} ${sy}L${ex} ${ey}`} stroke={C[c]} strokeWidth={w} strokeDasharray={dash ? '4 4' : undefined} fill="none" /><path d={head(x2, y2, t, k)} fill={C[c]} />{two && <path d={head(x1, y1, t + Math.PI, k)} fill={C[c]} />}{l && <T x={(mid ? (x1 + x2) / 2 : x2) + dx} y={(mid ? (y1 + y2) / 2 : y2) + dy} s={l} c={c} a={a} z={z} />}</g>
}
export const Dot = ({ x, y, c = 'ink', r = 3.5 }: { x: number; y: number; c?: Col; r?: number }) => <circle cx={x} cy={y} r={r} fill={C[c]} />
/** تسمية بخط رفيع يصل إلى الجزء المقصود */
export const Tag = ({ x, y, to, s, a = 's' }: { x: number; y: number; to: [number, number]; s: string; a?: 's' | 'e' }) => <g><path d={`M${x + (a === 's' ? -4 : 4)} ${y - 4}L${to[0]} ${to[1]}`} stroke={C.mut} strokeWidth="1" fill="none" /><circle cx={to[0]} cy={to[1]} r="2" fill={C.mut} /><T x={x} y={y} s={s} a={a} z={12} /></g>
export const Hatch = ({ x, y, w }: { x: number; y: number; w: number }) => <g><L d={`M${x} ${y}h${w}`} />{Array.from({ length: Math.floor(w / 9) }, (_, i) => <L key={i} d={`M${x + 6 + i * 9} ${y}l-5 6`} c="mut" w={1} />)}</g>
export const Arc = ({ x, y, r, a0, a1, c = 'mut', l, lr = 12, z = 13, w = 1.4 }: { x: number; y: number; r: number; a0: number; a1: number; c?: Col; l?: string; lr?: number; z?: number; w?: number }) => { const q = (t: number, k = r) => [x + k * Math.cos((t * Math.PI) / 180), y - k * Math.sin((t * Math.PI) / 180)], [sx, sy] = q(a0), [ex, ey] = q(a1), [tx, ty] = q((a0 + a1) / 2, r + lr); return <g><path d={`M${sx} ${sy}A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 0 : 1} ${ex} ${ey}`} stroke={C[c]} strokeWidth={w} fill="none" />{l && <T x={tx} y={ty + 4} s={l} z={z} c={c === 'mut' ? 'ink' : c} />}</g> }

/* ---------- المنحنيات ---------- */
type F = (x: number) => number
export interface Curve { f: F; c?: Col; d?: boolean; r?: [number, number]; n?: [number, number, string, An?] }
export interface Plot { x: string; y: string; X?: [number, number]; Y?: [number, number]; c?: Curve[]; xm?: [number, string, Col?, number?][]; ym?: [number, string, Col?, number?][]; pr?: [number, number, Col?][]; as?: [number, Col?][]; ln?: [number, number, number, number, Col?, boolean?][]; ar?: { f: F; r: [number, number]; c?: Col; f0?: F }[]; tri?: [number, number, number, number, string, string][]; tx?: [number, number, string, An?, Col?][]; dots?: [number, number, Col?][]; h?: number }
export const up: F = (x) => 1 - Math.exp(-x), dn: F = (x) => Math.exp(-x)
/** رسم المنحنى داخل أي مستطيل: يُستعمل أيضا في شاشات راسم الاهتزاز */
export const trace = (f: F, X: F, Y: F, a: number, b: number) => Array.from({ length: 73 }, (_, i) => a + (i / 72) * (b - a)).map((x, i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)}`).join('')
export function plot(p: Plot): Fig {
  const W = 320, H = p.h ?? 200, [x0, x1] = p.X ?? [0, 5], [y0, y1] = p.Y ?? [0, 1.18]
  const LM = Math.min(88, 14 + Math.max(10, ...(p.ym ?? []).map((m) => wide(m[1], 12)))), R = 16, TM = 24, B = 26
  const X: F = (v) => LM + ((v - x0) / (x1 - x0)) * (W - LM - R), Y: F = (v) => TM + ((y1 - v) / (y1 - y0)) * (H - TM - B), oy = Y(Math.max(y0, Math.min(y1, 0))), below = y0 >= 0
  return fig(H, () => <>
    {p.ar?.map((a, i) => <path key={i} d={trace(a.f, X, Y, ...a.r) + `L${X(a.r[1])} ${a.f0 ? Y(a.f0(a.r[1])) : oy}L${X(a.r[0])} ${a.f0 ? Y(a.f0(a.r[0])) : oy}Z`} fill={C[a.c ?? 'b']} opacity=".18" />)}
    {p.as?.map(([v, c], i) => <L key={i} d={`M${LM} ${Y(v)}H${W - R}`} c={c ?? 'mut'} w={1.2} dash />)}
    {p.pr?.map(([x, y, c], i) => <L key={i} d={`M${LM} ${Y(y)}H${X(x)}V${oy}`} c={c ?? 'o'} w={1.3} dash />)}
    {p.ln?.map(([a, b, c, d, col, dash], i) => <L key={i} d={`M${X(a)} ${Y(b)}L${X(c)} ${Y(d)}`} c={col ?? 'o'} w={1.8} dash={dash} />)}
    {p.c?.map((c, i) => <L key={i} d={trace(c.f, X, Y, ...(c.r ?? [x0, x1]))} c={c.c ?? 'b'} w={2.6} dash={c.d} />)}
    {p.tri?.map(([a, b, c, d, lx, ly], i) => <g key={i}><L d={`M${X(a)} ${Y(b)}H${X(c)}V${Y(d)}`} c="o" w={1.4} dash /><T x={(X(a) + X(c)) / 2} y={Y(b) + (d > b ? 14 : -6)} s={lx} z={12} c="o" /><T x={X(c) + 5} y={(Y(b) + Y(d)) / 2 + 4} s={ly} z={12} a="s" c="o" /></g>)}
    <A p={[LM, H - (below ? B : 8), LM, 10]} w={1.6} /><A p={[LM - 4, oy, W - 4, oy]} w={1.6} />
    <T x={LM + 7} y={17} s={p.y} a="s" z={12.5} b /><T x={W - 5} y={oy + 17} s={p.x} a="e" z={12.5} b />
    {p.pr?.map(([x, y, c], i) => <Dot key={i} x={X(x)} y={Y(y)} c={c ?? 'o'} />)}{p.dots?.map(([x, y, c], i) => <Dot key={i} x={X(x)} y={Y(y)} c={c ?? 'ink'} />)}
    {p.ym?.map(([v, s, c, o = 0], i) => <g key={i}><L d={`M${LM - 3} ${Y(v)}h6`} c={c ?? 'ink'} w={1.4} /><T x={LM - 7} y={Y(v) + 4 + o} s={s} a="e" z={12} c={c} /></g>)}
    {p.xm?.map(([v, s, c, o = 0], i) => <g key={i}><L d={`M${X(v)} ${oy - 3}v6`} c={c ?? 'ink'} w={1.4} /><T x={X(v) + o} y={oy + 17} s={s} z={12} c={c} /></g>)}
    {p.c?.map((c, i) => c.n && <T key={i} x={X(c.n[0])} y={Y(c.f(c.n[0])) + c.n[1]} s={c.n[2]} a={c.n[3] ?? 's'} z={12} c={c.c ?? 'b'} />)}
    {p.tx?.map(([x, y, s, a, c], i) => <T key={i} x={X(x)} y={Y(y)} s={s} a={a ?? 's'} z={12} c={c} />)}
  </>)
}

/* ---------- الدارات الكهربائية ---------- */
/** عنصر مرسوم أفقيا مركزه المبدأ؛ rot يدوره مع بقاء النص قائما */
const EL: Record<string, ReactNode> = {
  R: <rect x="-20" y="-8" width="40" height="16" rx="1.5" />,
  C: <><path d="M-4.5 -14V14M4.5 -14V14" strokeWidth="2.6" /></>,
  L: <path d="M-24 0a6 7 0 0 1 12 0a6 7 0 0 1 12 0a6 7 0 0 1 12 0a6 7 0 0 1 12 0" />,
  E: <><circle r="13" /><path d="M-13 0H13" /></>, I: <><circle r="13" /><path d="M0 -13V13" /></>,
  K: <path d="M-14 0L13 -11" />, Kc: <path d="M-14 0H14" />, D: <path d="M-8 -9V9L8 0ZM8 -9V9" />, lamp: <><circle r="11" /><path d="M-7.8 -7.8L7.8 7.8M-7.8 7.8L7.8 -7.8" /></>, A: <circle r="12" />, V: <circle r="12" />,
}
const GAP: Record<string, number> = { R: 20, C: 4.5, L: 24, E: 13, I: 13, K: 14, Kc: 0, D: 8, lamp: 11, A: 12, V: 12 }
/** k: النوع، l: التسمية، u: توتر مرسوم بسهم، s: جهة التسمية (1 أو −1) */
export interface El { k: string; l?: string; u?: string; s?: 1 | -1; c?: Col; pol?: boolean }
export function Elem({ x, y, v, e, dir = 1 }: { x: number; y: number; v?: boolean; e: El; dir?: 1 | -1 }) {
  const g = GAP[e.k], s = e.s ?? 1, c = e.c ?? 'ink'
  return <g><g transform={`translate(${x} ${y}) rotate(${v ? 90 : 0})`} fill={C.bg} stroke={C[c]} strokeWidth="1.8">{g > 0 && <path d={`M${-g} 0H${g}`} stroke={C.bg} strokeWidth="5" />}{e.k === 'L' && <path d="M-24 0H24" stroke={C.bg} strokeWidth="5" />}{EL[e.k]}{(e.k === 'K' || e.k === 'Kc') && <><circle cx="-14" r="2.4" fill={C[c]} /><circle cx="14" r="2.4" fill={C[c]} /></>}</g>
    {(e.k === 'A' || e.k === 'V') && <T x={x} y={y + 5} s={e.k} nh />}
    {e.pol && (v ? <><T x={x - 11} y={y - 15} s="+" c="r" /><T x={x - 11} y={y + 23} s="−" c="b" /></> : <><T x={x - 18} y={y - 8} s="+" c="r" /><T x={x + 18} y={y - 8} s="−" c="b" /></>)}
    {e.l && (v ? <T x={x + (e.u ? 32 : 20) * s} y={y + 5} s={e.l} a={s > 0 ? 's' : 'e'} /> : <T x={x} y={y + (s > 0 ? (e.u ? 36 : 28) : e.u ? -30 : e.k === 'C' ? -22 : -17)} s={e.l} />)}
    {e.u && (v ? <><A p={dir > 0 ? [x + 18 * s, y + 24, x + 18 * s, y - 24] : [x + 18 * s, y - 24, x + 18 * s, y + 24]} c="b" w={1.4} />{!e.l && <T x={x + 25 * s} y={y + 5} s={e.u} a={s > 0 ? 's' : 'e'} c="b" />}</> : <><A p={dir > 0 ? [x - 26, y + 18 * s, x + 26, y + 18 * s] : [x + 26, y + 18 * s, x - 26, y + 18 * s]} c="b" w={1.4} />{!e.l && <T x={x} y={y + (s > 0 ? 34 : -25)} s={e.u} c="b" />}</>)}
    {e.u && e.l && (v ? <T x={x + 25 * s} y={y - 20} s={e.u} a={s > 0 ? 's' : 'e'} c="b" /> : <T x={x + 32} y={y + 22 * s + (s > 0 ? 0 : 8)} s={e.u} a="s" c="b" />)}</g>
}
export interface Loop { t?: El[]; r?: El[]; b?: El[]; l?: El[]; box?: [number, number, number, number]; i?: string; taps?: [number, number, string, number, number][]; extra?: ReactNode }
/** دارة متسلسلة على شكل مستطيل: التيار يدور مع عقارب الساعة انطلاقا من القطب الموجب للمولد في اليسار */
export function Circ({ t = [], r = [], b = [], l = [], box = [62, 46, 262, 150], i, taps, extra }: Loop) {
  const [x0, y0, x1, y1] = box, at = (n: number, k: number, a: number, z: number) => a + ((k + 1) / (n + 1)) * (z - a)
  return <g><rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="none" stroke={C.ink} strokeWidth="1.8" />{extra}
    {t.map((e, k) => <Elem key={'t' + k} x={at(t.length, k, x0, x1)} y={y0} e={{ s: -1, ...e }} dir={-1} />)}{b.map((e, k) => <Elem key={'b' + k} x={at(b.length, k, x0, x1)} y={y1} e={e} />)}
    {r.map((e, k) => <Elem key={'r' + k} x={x1} y={at(r.length, k, y0, y1)} v e={e} />)}{l.map((e, k) => <Elem key={'l' + k} x={x0} y={at(l.length, k, y0, y1)} v e={{ s: -1, ...e }} />)}
    {i && <A p={[x0 + 10, y0, x0 + 26, y0]} c="r" l={i} dx={-6} dy={-9} n={9} />}
    {taps?.map(([x, y, s, dx, dy], k) => <g key={'p' + k}><Dot x={x} y={y} c="o" /><L d={`M${x} ${y}l${dx} ${dy}`} c="o" w={1.6} />{s === 'gnd' ? <Gnd x={x + dx} y={y + dy} /> : <g><rect x={x + dx - 15} y={y + dy - 10} width="30" height="20" rx="10" fill="var(--panel)" stroke={C.o} strokeWidth="1.6" /><g className="nh"><text x={x + dx} y={y + dy + 4.5} textAnchor="middle" fontSize="12" fill="var(--ink)" fontWeight="600">{plain(s)}</text></g></g>}</g>)}</g>
}
export const Gnd = ({ x, y }: { x: number; y: number }) => <L d={`M${x} ${y}v6m-10 0h20m-16 4h12m-8 4h4`} c="o" w={1.8} />
/** شاشة راسم الاهتزاز */
export const Screen = ({ x = 60, y, w = 200, h = 104, c }: { x?: number; y: number; w?: number; h?: number; c: { f: F; c: Col; l: string; at: [number, number, An?] }[] }) => { const X: F = (v) => x + 8 + (v / 5) * (w - 16), Y: F = (v) => y + h / 2 - v * (h / 2 - 10); return <g><rect x={x} y={y} width={w} height={h} rx="8" fill={C.fill} stroke={C.mut} strokeWidth="1.4" />{Array.from({ length: 7 }, (_, i) => <L key={i} d={`M${x + ((i + 1) * w) / 8} ${y + 1}v${h - 2}`} c="line" w={0.8} />)}{Array.from({ length: 5 }, (_, i) => <L key={'h' + i} d={`M${x + 1} ${y + ((i + 1) * h) / 6}h${w - 2}`} c="line" w={i === 2 ? 1.8 : 0.8} />)}{c.map((k, i) => <g key={i}><L d={trace(k.f, X, Y, 0, 5)} c={k.c} w={2.6} /><T x={X(k.at[0])} y={Y(k.at[1])} s={k.l} a={k.at[2] ?? 's'} c={k.c} z={12} /></g>)}</g> }

/* ---------- أدوات المخبر ---------- */
const glass = { fill: 'none', stroke: 'var(--glass)', strokeWidth: 1.8, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
export const Glass = ({ d }: { d: string }) => <path d={d} {...glass} />
/** بيشر: x المركز، y القاعدة */
export const Beaker = ({ x, y, w = 54, h = 50, lv = 0.6, c = 'w' as Col, o = 0.55 }: { x: number; y: number; w?: number; h?: number; lv?: number; c?: Col; o?: number }) => <g><rect x={x - w / 2 + 1.5} y={y - h * lv} width={w - 3} height={h * lv - 1.5} rx="4" fill={C[c]} opacity={o} /><Glass d={`M${x - w / 2 - 3} ${y - h}l3 4V${y - 5}q0 5 5 5H${x + w / 2 - 5}q5 0 5 -5V${y - h + 4}l3 -4`} /></g>
export const Stirrer = ({ x, y, w = 78 }: { x: number; y: number; w?: number }) => <g><rect x={x - w / 2} y={y} width={w} height="18" rx="4" fill="var(--steel)" /><circle cx={x - w / 2 + 11} cy={y + 9} r="4" fill={C.bg} /><rect x={x + w / 2 - 20} y={y + 6} width="12" height="6" rx="2" fill={C.g} /></g>
export const Magnet = ({ x, y }: { x: number; y: number }) => <rect x={x - 9} y={y - 6} width="18" height="5" rx="2.5" fill={C.ink} />
export const Stand = ({ x, y0, y1, arms = [] }: { x: number; y0: number; y1: number; arms?: [number, number][] }) => <g><rect x={x - 26} y={y1 - 5} width="52" height="5" rx="2" fill="var(--steel)" /><L d={`M${x} ${y0}V${y1 - 4}`} c="mut" w={3} />{arms.map(([y, to], i) => <g key={i}><L d={`M${x} ${y}H${to}`} c="mut" w={2.2} /><circle cx={x} cy={y} r="3.6" fill={C.mut} /></g>)}</g>
export const Burette = ({ x, y, h = 90, lv = 0.8, c = 'b' as Col }: { x: number; y: number; h?: number; lv?: number; c?: Col }) => <g><rect x={x - 4.5} y={y + h * (1 - lv)} width="9" height={h * lv} fill={C[c]} opacity=".5" /><Glass d={`M${x - 5.5} ${y}V${y + h}L${x - 1.5} ${y + h + 5}V${y + h + 20}h3V${y + h + 5}L${x + 5.5} ${y + h}V${y}`} />{Array.from({ length: 8 }, (_, i) => <L key={i} d={`M${x - 5} ${y + 8 + (i * (h - 14)) / 7}h${i % 2 ? 3 : 5}`} c="mut" w={1} />)}<L d={`M${x - 8} ${y + h + 10}h16`} c="ink" w={3} /><path d={`M${x} ${y + h + 24}q3.4 5 0 7q-3.4 -2 0 -7`} fill={C[c]} /></g>
/** حوجلة كروية: المركز (x,y)، نصف القطر r، العنق حتى top */
export const Flask = ({ x, y, r = 28, top, lv = 0.45, c = 'o' as Col, nw = 8 }: { x: number; y: number; r?: number; top: number; lv?: number; c?: Col; nw?: number }) => { const ly = y + r - 2 * r * lv, d = Math.sqrt(Math.max(0, r * r - (ly - y) ** 2)), n = Math.sqrt(r * r - nw * nw); return <g><path d={`M${x - d} ${ly}A${r} ${r} 0 ${ly < y ? 1 : 0} 0 ${x + d} ${ly}Z`} fill={C[c]} opacity=".45" /><Glass d={`M${x - nw} ${top}V${y - n}A${r} ${r} 0 1 0 ${x + nw} ${y - n}V${top}`} /></g> }
/** حوجلة عيارية: y القاعدة، fill من 0 إلى 1 (1 = خط العيار) */
export const VFlask = ({ x, y, lv = 0, c = 'w' as Col, cap, tilt = 0, k = 1 }: { x: number; y: number; lv?: number; c?: Col; cap?: boolean; tilt?: number; k?: number }) => { const by = -17, r = 17, ly = by + r - 2 * r * Math.min(0.97, lv / 0.8), d = Math.sqrt(Math.max(0, r * r - (ly - by) ** 2)); return <g transform={`translate(${x} ${y}) scale(${k}) rotate(${tilt} 0 -30)`}>{lv > 0 && <path d={`M${-d} ${ly}A${r} ${r} 0 ${ly < by ? 1 : 0} 0 ${d} ${ly}Z`} fill={C[c]} opacity=".6" />}{lv > 0.8 && <rect x="-3.4" y={-58} width="6.8" height="26" fill={C[c]} opacity=".6" />}<Glass d="M-4.5 -72V-33.4A17 17 0 1 0 4.5 -33.4V-72" /><L d="M-8 -58H8" c="r" w={1.4} />{cap && <path d="M-5.5 -78h11l-2 9h-7z" fill={C.ink} />}</g> }
export const Heater = ({ x, y, w = 74 }: { x: number; y: number; w?: number }) => <g><path d={`M${x - w / 2} ${y}h8q2 26 ${w / 2 - 8} 26t${w / 2 - 8} -26h8v36q0 5 -5 5h${-(w - 10)}q-5 0 -5 -5z`} fill="var(--steel)" /><circle cx={x + w / 2 - 14} cy={y + 32} r="4" fill={C.bg} /><rect x={x - w / 2 + 8} y={y + 29} width="12" height="6" rx="2" fill={C.r} /></g>
/** مبرد شاقولي مركزه x من y0 إلى y1، مع دخول الماء من الأسفل وخروجه من الأعلى */
export const Condenser = ({ x, y0, y1, plain: straight }: { x: number; y0: number; y1: number; plain?: boolean }) => { const n = Math.floor((y1 - y0 - 10) / 14); return <g><rect x={x - 11} y={y0} width="22" height={y1 - y0} rx="6" fill={C.b} opacity=".18" /><Glass d={`M${x - 11} ${y0 + 5}q0 -5 7 -5v-10M${x + 11} ${y0 + 5}q0 -5 -7 -5v-10M${x - 11} ${y0 + 5}V${y1 - 5}q0 5 7 5v9M${x + 11} ${y0 + 5}V${y1 - 5}q0 5 -7 5v9M${x + 11} ${y0 + 12}h9M${x - 11} ${y1 - 12}h-9`} />{straight ? <Glass d={`M${x - 4} ${y0}V${y1}M${x + 4} ${y0}V${y1}`} /> : Array.from({ length: n }, (_, i) => <circle key={i} cx={x} cy={y0 + 11 + i * 14} r="6" {...glass} strokeWidth={1.3} />)}</g> }
export const Meter = ({ x, y, s, w = 54, h = 40 }: { x: number; y: number; s: string; w?: number; h?: number }) => <g><rect x={x} y={y} width={w} height={h} rx="6" fill="var(--steel)" /><rect x={x + 6} y={y + 6} width={w - 12} height="17" rx="3" fill="#2c3d40" /><g className="nh"><text x={x + w / 2} y={y + 18.5} textAnchor="middle" fontSize="11.5" fill="#a9e6c6" direction="ltr">{s}</text></g><circle cx={x + 14} cy={y + h - 9} r="3.4" fill={C.o} /><circle cx={x + w - 14} cy={y + h - 9} r="3.4" fill={C.b} /></g>
export const Num = ({ x, y, n }: { x: number; y: number; n: number }) => <g className="nh"><circle cx={x} cy={y} r="9" fill={C.ink} /><text x={x} y={y + 4} textAnchor="middle" fontSize="11.5" fill={C.bg} fontWeight="600">{n}</text></g>

/* ---------- النواة ---------- */
export const Nuc = ({ x, y, z, n, r = 7, gap = 0.92 }: { x: number; y: number; z: number; n: number; r?: number; gap?: number }) => { const A0 = z + n, acc = (i: number) => Math.floor(((i + 1) * z) / A0) - Math.floor((i * z) / A0); return <g>{Array.from({ length: A0 }, (_, i) => { const k = A0 - 1 - i, q = k * 2.39996, d = A0 < 5 ? (A0 === 1 ? 0 : r * 0.98) : r * gap * Math.sqrt(k) * 1.12, th = A0 < 5 ? (k * 2 * Math.PI) / A0 + 0.5 : q; return <circle key={i} cx={x + d * Math.cos(th)} cy={y + d * Math.sin(th)} r={r} fill={acc(k) ? C.r : C.b} stroke={C.bg} strokeWidth="1" /> })}</g> }
