/** التصاميم: كل تصميم لون وخط وخلفية وزوايا، نهاري وليلي. التلميذ يختار واحدا ثم يغير منه ما يريد. */
import { fit, hex, lch, mix, type LCH } from './oklch'

export type Mode = 'light' | 'dark'
export type FontId = 'readex' | 'cairo' | 'baloo' | 'kitab'
export type PatId = 'plain' | 'dots' | 'squares' | 'seyes' | 'waves' | 'dunes' | 'zellij' | 'stars'
export type PaperId = 'white' | 'cream' | 'squares' | 'night'
/** ما اختاره التلميذ. كل خانة غائبة تأخذ قيمة التصميم */
export interface Look { id: string; mode?: Mode; hue?: number; font?: FontId; pat?: PatId; size?: number; k?: number; paper?: PaperId }
export type Vars = Record<string, string>
interface Seed { /** صبغة الخلفية وتشبعها */ h: number; c: number; bg: number; /** اللون الرئيسي */ a: LCH; panel?: number; ink?: number }
export interface Design {
  id: string; name: string; sub: string; light: Seed; dark: Seed; font: FontId; pat: PatId; k: number; paper: PaperId
  /** يظهر داكنا ما لم يطلب التلميذ غير ذلك */ night?: true
  /** الشريط العلوي بلون التصميم */ bar?: true
  /** ألوان الوحدات: تمتزج مع هذا اللون بهذا القدر */ blend?: [string, number]
  /** حدود واضحة بدل الظلال */ line?: true
  /** تباين أدنى أعلى من المعتاد */ strong?: true
}

const teal = 'massar'
export const DESIGNS: Design[] = [
  { id: teal, name: 'المسار', sub: 'أخضر هادئ، التصميم الأصلي', light: { h: 170, c: 0.008, bg: 0.96, a: [0.48, 0.08, 194] }, dark: { h: 190, c: 0.012, bg: 0.225, a: [0.8, 0.08, 187] }, font: 'readex', pat: 'dots', k: 1, paper: 'white' },
  { id: 'karras', name: 'الكراس', sub: 'سطور وحبر بنفسجي ككراس القسم', light: { h: 285, c: 0.006, bg: 0.985, a: [0.44, 0.13, 285] }, dark: { h: 285, c: 0.02, bg: 0.215, a: [0.8, 0.085, 290] }, font: 'cairo', pat: 'seyes', k: 0.45, paper: 'squares', line: true },
  { id: 'kitab', name: 'الكتاب', sub: 'ورق دافئ للقراءة الطويلة', light: { h: 82, c: 0.026, bg: 0.945, a: [0.43, 0.1, 25], panel: 0.978, ink: 0.29 }, dark: { h: 65, c: 0.016, bg: 0.22, a: [0.8, 0.075, 55], ink: 0.89 }, font: 'kitab', pat: 'plain', k: 0.45, paper: 'cream', blend: ['#e3cfa4', 0.3] },
  { id: 'bahr', name: 'البحر', sub: 'أزرق صاف وأمواج هادئة', light: { h: 228, c: 0.016, bg: 0.965, a: [0.49, 0.095, 236] }, dark: { h: 238, c: 0.03, bg: 0.215, a: [0.81, 0.08, 225] }, font: 'cairo', pat: 'waves', k: 1.4, paper: 'white' },
  { id: 'sahra', name: 'الصحراء', sub: 'رمل وطين وكثبان', light: { h: 72, c: 0.024, bg: 0.955, a: [0.5, 0.105, 48] }, dark: { h: 50, c: 0.02, bg: 0.22, a: [0.81, 0.09, 65] }, font: 'readex', pat: 'dunes', k: 1.2, paper: 'cream', blend: ['#f0c891', 0.22] },
  { id: 'zellij', name: 'الزليج', sub: 'نجوم القصبة وأزرقها', light: { h: 210, c: 0.007, bg: 0.972, a: [0.42, 0.115, 258] }, dark: { h: 255, c: 0.034, bg: 0.215, a: [0.81, 0.08, 245] }, font: 'kitab', pat: 'zellij', k: 0.7, paper: 'white', bar: true },
  { id: 'khuzama', name: 'الخزامى', sub: 'بنفسجي ناعم وزوايا دائرية', light: { h: 305, c: 0.016, bg: 0.965, a: [0.49, 0.12, 305] }, dark: { h: 305, c: 0.026, bg: 0.225, a: [0.82, 0.085, 308] }, font: 'baloo', pat: 'plain', k: 1.8, paper: 'white' },
  { id: 'ward', name: 'الورد', sub: 'وردي دافئ وخط ودود', light: { h: 8, c: 0.014, bg: 0.967, a: [0.49, 0.125, 5] }, dark: { h: 0, c: 0.02, bg: 0.225, a: [0.82, 0.085, 5] }, font: 'baloo', pat: 'dots', k: 1.8, paper: 'white' },
  { id: 'sabboura', name: 'السبورة', sub: 'طباشير على سبورة القسم', light: { h: 150, c: 0.006, bg: 0.968, a: [0.45, 0.085, 155] }, dark: { h: 163, c: 0.036, bg: 0.265, a: [0.88, 0.1, 95], ink: 0.95 }, font: 'cairo', pat: 'plain', k: 0.6, paper: 'night', night: true, line: true },
  { id: 'fada', name: 'الفضاء', sub: 'ليل عميق ونجوم', light: { h: 275, c: 0.014, bg: 0.96, a: [0.45, 0.12, 278] }, dark: { h: 272, c: 0.04, bg: 0.19, a: [0.81, 0.09, 268] }, font: 'readex', pat: 'stars', k: 1.3, paper: 'night', night: true },
  { id: 'basit', name: 'البسيط', sub: 'أبيض ورمادي دون زينة', light: { h: 250, c: 0.002, bg: 0.972, a: [0.41, 0.04, 250] }, dark: { h: 250, c: 0.004, bg: 0.205, a: [0.85, 0.035, 245] }, font: 'readex', pat: 'plain', k: 0.8, paper: 'white', line: true },
  { id: 'wadih', name: 'الواضح جدا', sub: 'تباين عال وحدود قوية لضعاف البصر', light: { h: 250, c: 0, bg: 1, a: [0.36, 0.14, 264], panel: 1, ink: 0.13 }, dark: { h: 250, c: 0, bg: 0, a: [0.9, 0.15, 100], panel: 0.16, ink: 1 }, font: 'cairo', pat: 'plain', k: 0.7, paper: 'white', line: true, strong: true, bar: true },
]
export const design = (id?: string) => DESIGNS.find((d) => d.id === id) ?? DESIGNS[0]

export const FONTS: Record<FontId, { name: string; ui: string; head: string }> = {
  readex: { name: 'واضح', ui: "'Readex Pro Variable'", head: "'Readex Pro Variable'" },
  cairo: { name: 'القاهرة', ui: "'Cairo Text','Readex Pro Variable'", head: "'Cairo Text','Readex Pro Variable'" },
  baloo: { name: 'ودود', ui: "'Baloo Text','Readex Pro Variable'", head: "'Baloo Text','Readex Pro Variable'" },
  kitab: { name: 'كتاب', ui: "'Naskh Text','Readex Pro Variable'", head: "'Messiri Text','Readex Pro Variable'" },
}
export const PATS: Record<PatId, string> = { plain: 'دون خلفية', dots: 'نقاط', squares: 'مربعات', seyes: 'سطور الكراس', waves: 'أمواج', dunes: 'كثبان', zellij: 'زليج', stars: 'نجوم' }
export const SHEETS: Record<PaperId, string> = { white: 'بيضاء', cream: 'كريمية', squares: 'مربعات', night: 'ليلية' }
export const SIZES: [string, number][] = [['عادي', 1], ['كبير', 1.1], ['كبير جدا', 1.2]]
export const CORNERS: [string, number][] = [['حادة', 0.4], ['عادية', 1], ['دائرية', 1.8]]
/** ألوان جاهزة لمن يريد لونه: اسم وصبغة */
export const HUES: [string, number][] = [['أخضر مزرق', 194], ['أخضر', 152], ['زيتوني', 118], ['عنبري', 68], ['قرميدي', 38], ['أحمر وردي', 12], ['أرجواني', 335], ['بنفسجي', 300], ['نيلي', 276], ['أزرق', 250], ['سماوي', 225]]

/** ألوان الوحدات السبع: لون الإطار، لون المشهد، ولون العناوين */
export const UNIT_HUES: [string, string, string][] = [['#f7baa9', '#fde3dc', '#7b3a29'], ['#d2c0f5', '#ece5fb', '#58427c'], ['#a6cffa', '#dbecfd', '#205282'], ['#f2b7d0', '#fbe2ec', '#763755'], ['#d7dd93', '#edf0d0', '#4f5505'], ['#9cdbbe', '#d8f0e5', '#045f43'], ['#f1d291', '#faecd2', '#704e00']]
export const DK = '#213132'

const BASE: Record<Mode, Vars> = {
  light: { 'color-scheme': 'light', '--bg': '#edf4f1', '--dotc': '#cddad5', '--panel': '#fbfdfc', '--ink': '#213132', '--mut': '#526465', '--line': '#d7e1dd', '--fill': '#e6f0ec', '--sel': '#0f6b6b', '--onsel': '#fff', '--soft': '#d3ebe7', '--softink': '#0a5354', '--link': '#0a6466', '--btn': '#0f6b6b', '--btnink': '#fff', '--s1': '#2b72b4', '--s2': '#c06325', '--s3': '#049675', '--s4': '#a12e39', '--s5': '#7862bf', '--axis': '#cfdad6', '--water': '#93c1de', '--glass': '#6d8086', '--steel': '#aebabd', '--good': '#1a6b45', '--goodbg': '#dbf0e2', '--bad': '#9c3a30', '--badbg': '#f8e3de', '--tip': '#f8f0d3', '--veil': 'transparent', '--pveil': 'transparent', '--day': '100%', '--sh': '0 0 0 1px rgba(33,70,68,.07),0 1px 2px rgba(33,70,68,.05),0 6px 18px rgba(33,70,68,.07)' },
  dark: { 'color-scheme': 'dark', '--bg': '#151e1d', '--dotc': '#33413f', '--panel': '#202a29', '--ink': '#e0e8e5', '--mut': '#a7b4b1', '--line': '#364342', '--fill': '#2b3736', '--sel': '#7fcfc4', '--onsel': '#0f2625', '--soft': '#234a48', '--softink': '#c0ebe5', '--link': '#8fd6cc', '--btn': '#7fcfc4', '--btnink': '#0f2625', '--s1': '#5b97d3', '--s2': '#d07940', '--s3': '#4ab494', '--s4': '#ca545d', '--s5': '#8f7ad9', '--axis': '#4c5b59', '--water': '#4f87b0', '--glass': '#a3b4b6', '--steel': '#74858a', '--good': '#9ddcb8', '--goodbg': '#234838', '--bad': '#f0b1a6', '--badbg': '#54302b', '--tip': '#443d22', '--veil': 'rgba(16,26,25,.26)', '--pveil': 'rgba(16,26,25,.12)', '--day': '0%', '--sh': '0 0 0 1px rgba(220,240,235,.07),0 5px 14px rgba(0,0,0,.28)' },
}
const SERIES = ['--s1', '--s2', '--s3', '--s4', '--s5'] as const
const shift = (s: string, l: number): LCH => { const x = lch(s); return [l, x[1], x[2]] }

/** الألوان المأخوذة من اللون الرئيسي: الأزرار والروابط والمختار */
function accent(a: LCH, m: Mode, bg: string, panel: string, fill: string, strong?: true): Vars {
  const [l, c, h] = a, ok = strong ? 7.2 : 4.7
  if (m === 'light') {
    const sel = fit([l, c, h], ['#ffffff'], ok), soft = hex([0.918, Math.min(c * 0.42, 0.042), h])
    return { '--sel': sel, '--onsel': '#fff', '--btn': sel, '--btnink': '#fff', '--soft': soft, '--softink': fit([l - 0.08, c * 0.9, h], [soft], 7), '--link': fit([l - 0.02, c, h], [bg, panel, fill, soft], ok) }
  }
  const sel = hex(a), soft = hex([0.375, Math.min(c * 0.62, 0.055), h])
  return { '--sel': sel, '--onsel': fit([0.26, 0.03, h], [sel], 7), '--btn': sel, '--btnink': fit([0.26, 0.03, h], [sel], 7), '--soft': soft, '--softink': fit([0.91, c * 0.5, h], [soft], 7), '--link': fit([l + 0.01, c * 0.95, h], [bg, panel, fill, soft], ok) }
}
function neutral(d: Design, m: Mode): Vars {
  const { h, c, bg: b, panel: p, ink: i } = d[m], L = m === 'light', n = (l: number, k = 1) => hex([l, c * k, h]), S = d.strong
  const bg = n(b), panel = n(p ?? (L ? 0.994 : b + 0.05), L ? 0.3 : 0.95), fill = n(L ? (S ? 0.94 : b - 0.022) : S ? 0.27 : b + 0.095, 1.25), tone: Vars = { ...BASE[m] }
  const ink = n(i ?? (L ? 0.3 : 0.925), L ? 1.4 : 0.5), mut = fit([L ? (S ? 0.3 : 0.49) : S ? 0.9 : 0.76, L ? Math.max(c, 0.008) : c * 0.7, h], [fill, bg, panel], S ? 7.5 : 4.9), line = n(L ? (S ? 0.45 : b - 0.075) : S ? 0.75 : b + 0.14, 1.5)
  Object.assign(tone, { '--bg': bg, '--panel': panel, '--fill': fill, '--ink': ink, '--mut': mut, '--line': line, '--axis': n(L ? (S ? 0.6 : 0.87) : S ? 0.7 : b + 0.22, 1.3), '--dotc': n(L ? (S ? 0.7 : b - 0.1) : b + 0.16, 1.8) })
  // المنحنيات والحالات: نفس الصبغات في كل تصميم، وإضاءتها تتبع الخلفية حتى تبقى واضحة
  for (const k of SERIES) tone[k] = fit(lch(BASE[m][k]), [panel, bg], S ? 4.8 : 3.1)
  if (!L) for (const [k, l] of [['--goodbg', b + 0.14], ['--badbg', b + 0.13], ['--tip', b + 0.135]] as const) tone[k] = hex(shift(BASE.dark[k], l))
  for (const [k, on] of [['--good', '--goodbg'], ['--bad', '--badbg']] as const) tone[k] = fit(lch(BASE[m][k]), [tone[on], panel, bg], S ? 7 : 4.9)
  if (!L) { const v = lch(bg).map((x, j) => (j ? x : x * 0.95)) as LCH, r = hex(v), a = [1, 3, 5].map((j) => parseInt(r.slice(j, j + 2), 16)).join(','); tone['--veil'] = `rgba(${a},.26)`; tone['--pveil'] = `rgba(${a},.12)` }
  return tone
}
const cache = new Map<string, Vars>()
/** كل متغيرات التصميم كما تُكتب في CSS */
export function vars(o: Look, m: Mode): Vars {
  const key = JSON.stringify([o, m]), hit = cache.get(key); if (hit) return hit
  const d = design(o.id), t = d.id === teal ? { ...BASE[m] } : neutral(d, m), own = o.hue !== undefined
  if (d.id !== teal || own) { const a = d[m].a; Object.assign(t, accent(own ? [a[0], Math.max(a[1], m === 'light' ? 0.095 : 0.085), o.hue!] : a, m, t['--bg'], t['--panel'], t['--fill'], d.strong)) }
  const k = o.k ?? d.k, f = FONTS[o.font ?? d.font], pat = o.pat ?? d.pat
  Object.assign(t, { '--k': String(k), '--r': `${+(13 * k).toFixed(1)}px`, '--fr': `${k > 1 ? +(3 + (k - 1) * 18).toFixed(1) : 3}px`, '--z': String(o.size ?? 1), '--zb': String(Math.min(o.size ?? 1, 1.05)), '--font': `${f.ui},system-ui,sans-serif`, '--hfont': `${f.head},system-ui,sans-serif`, '--dk': DK })
  if (d.id !== teal || o.k !== undefined) t['--sh'] = d.line ? `0 0 0 ${d.strong ? 1.5 : 1}px ${t['--line']}` : m === 'light' ? (k > 1.3 ? `0 0 0 1px ${rgba(t['--sel'], 0.05)},0 4px 18px ${rgba(t['--sel'], 0.09)}` : `0 0 0 1px ${rgba(t['--ink'], 0.07)},0 1px 2px ${rgba(t['--ink'], 0.05)},0 6px 18px ${rgba(t['--ink'], 0.05)}`) : '0 0 0 1px rgba(255,255,255,.07)'
  if (d.id !== teal || own) { const [, c, h] = lch(t['--btn']); t['--logo'] = d.bar && m === 'light' ? 'rgba(255,255,255,.17)' : hex([0.46, c, h]) }
  if (d.bar) { t['--bar'] = m === 'light' ? t['--btn'] : t['--panel']; t['--barink'] = m === 'light' ? '#fff' : t['--ink'] }
  UNIT_HUES.forEach((u, i) => { const [a, b, c] = d.blend ? [mix(u[0], d.blend[0], d.blend[1]), mix(u[1], d.blend[0], d.blend[1] * 0.5), u[2]] : u; t[`--u${i + 1}`] = a; t[`--u${i + 1}s`] = b; t[`--u${i + 1}d`] = c })
  t['--lf'] = d.blend ? 'sepia(.22) saturate(.92)' : 'sepia(0)'
  // التصميم الأصلي: النقاط تحت الوحدات فقط. غيره: الخلفية في كل الصفحات، والكتابة تبقى مقروءة فوقها
  if (d.id !== teal || o.pat) {
    const [img, size] = pattern(pat, t, m); t['--pat'] = img; t['--pats'] = size; t['--bpat'] = 'none'
    if (pat !== 'plain') for (const x of ['--mut', '--link']) t[x] = fit(lch(t[x]), [patInk(t, m), t['--bg'], t['--panel'], t['--fill']], 4.6)
  }
  cache.set(key, t); return t
}
const rgba = (s: string, a: number) => { const x = s.length === 4 ? s.slice(1).replace(/./g, '$&$&') : s.slice(1); return `rgba(${[0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16)).join(',')},${a})` }

/* ---------- الخلفيات: رسوم خفيفة جدا، لا تزاحم الكتابة فوقها ---------- */
const svg = (w: number, h: number, s: string) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${s}</svg>`).replace(/'/g, '%27')}")`
/** أغمق لون في الخلفية: عليه أيضا يجب أن تُقرأ الكتابة */
export const patInk = (t: Vars, m: Mode) => mix(t['--bg'], t['--sel'], m === 'light' ? 0.13 : 0.15)
function pattern(p: PatId, t: Vars, m: Mode): [string, string] {
  const c = patInk(t, m), f = mix(t['--bg'], c, 0.55)
  switch (p) {
    case 'dots': return [`radial-gradient(circle,${c} 1.2px,transparent 1.5px)`, '22px 22px']
    case 'squares': return [`linear-gradient(${f} 1px,transparent 1px),linear-gradient(90deg,${f} 1px,transparent 1px)`, '22px 22px']
    case 'seyes': return [`linear-gradient(${c} 1px,transparent 1px),linear-gradient(90deg,${c} 1px,transparent 1px),linear-gradient(${f} 1px,transparent 1px)`, '36px 36px,36px 36px,36px 9px']
    case 'waves': return [svg(120, 40, `<g fill='none' stroke='${f}' stroke-width='1.6'><path d='M0 12c15 0 15-8 30-8s15 8 30 8 15-8 30-8 15 8 30 8'/><path d='M-30 32c15 0 15-8 30-8s15 8 30 8 15-8 30-8 15 8 30 8 15-8 30-8 15 8 30 8'/></g>`), '120px 40px']
    case 'dunes': return [svg(320, 120, `<g fill='none' stroke='${f}' stroke-width='1.6'><path d='M0 30C60 30 90 4 160 4s100 26 160 26'/><path d='M0 62c50 0 110 26 170 26S270 62 320 62'/><path d='M0 100c70 0 80-22 150-22s110 22 170 22'/></g>`), '320px 120px']
    case 'zellij': { const s = 36, a = 15, q = a * 0.4142, star = (x: number, y: number) => `<path d='M${[[a, q], [a, -q], [q, -a], [-q, -a], [-a, -q], [-a, q], [-q, a], [q, a]].map(([i, j]) => `${(x + i * 0.72).toFixed(1)} ${(y + j * 0.72).toFixed(1)}`).join('L')}Z'/><path d='M${x - a * 0.78} ${y - a * 0.78}h${a * 1.56}v${a * 1.56}h${-a * 1.56}zM${x} ${y - a * 1.1}l${a * 1.1} ${a * 1.1}-${a * 1.1} ${a * 1.1}-${a * 1.1}-${a * 1.1}z'/>`; return [svg(s * 2, s * 2, `<g fill='none' stroke='${f}' stroke-width='1.3'>${star(s, s)}${[[0, 0], [2 * s, 0], [0, 2 * s], [2 * s, 2 * s]].map(([x, y]) => star(x, y)).join('')}<path d='M${s} 0v${s - a * 1.1}M${s} ${s + a * 1.1}V${2 * s}M0 ${s}h${s - a * 1.1}M${s + a * 1.1} ${s}H${2 * s}'/></g>`), '72px 72px'] }
    case 'stars': { const pts = [[18, 24, 1.1], [64, 90, 0.8], [120, 38, 1.4], [170, 128, 0.9], [40, 160, 1.3], [206, 60, 0.8], [96, 200, 1], [150, 212, 0.7], [224, 180, 1.2], [8, 104, 0.7], [188, 14, 0.9], [78, 136, 0.7]]; return [svg(240, 240, pts.map(([x, y, r]) => `<circle cx='${x}' cy='${y}' r='${r}' fill='${m === 'dark' ? mix(t['--bg'], t['--ink'], 0.42) : c}'/>`).join('')), '240px 240px'] }
    default: return ['none', 'auto']
  }
}

/* ---------- التطبيق على الصفحة ---------- */
export const paperOf = (o: Look): PaperId => o.paper ?? design(o.id).paper
export const modeOf = (o: Look, sysDark: boolean): Mode => o.mode ?? (design(o.id).night || sysDark ? 'dark' : 'light')
const list = (v: Vars) => Object.entries(v).map(([k, x]) => `${k}:${x}`).join(';')
/** ما تأخذه الورقة الليلية من ألوان التصميم الداكنة */
const NIGHT = ['--ink', '--mut', '--line', '--fill', '--link', '--sel', '--onsel', '--soft', '--softink', '--good', '--goodbg', '--bad', '--badbg', '--tip', ...SERIES, '--axis', '--water', '--glass', '--steel']
function css(o: Look, m: Mode) {
  const d = vars(o, 'dark'), night = paperOf(o) === 'night' ? `html:root[data-look] :is(.a4in,.a4c){color-scheme:dark;--pp:${d['--panel']};--pveil:transparent;${list(Object.fromEntries(NIGHT.map((k) => [k, d[k]])))}}` : ''
  return `@media screen{html:root[data-look]{${list(vars(o, m))}}${night}}`
}
/** نسخة يقرأها look.js قبل ظهور الصفحة، حتى لا يومض التصميم الأصلي */
export const SAVED = 'majal:look'
export function boot(o: Look) {
  const c = (m: Mode) => [css(o, m), vars(o, m)['--bar'] ?? vars(o, m)['--bg']], d = design(o.id)
  return { id: d.id, mode: o.mode ?? (d.night ? 'dark' : ''), paper: paperOf(o), light: c('light'), dark: c('dark') }
}
/** اختيار محفوظ قد يأتي من نسخة أخرى أو ملف معدّل: لا يبقى منه إلا ما تعرفه الصفحة */
export function clean(o?: Partial<Record<keyof Look, unknown>>): Look | undefined {
  if (!o || typeof o !== 'object') return undefined
  const has = <T extends string>(t: Record<T, unknown>, x: unknown): x is T => typeof x === 'string' && Object.hasOwn(t, x), num = (x: unknown, a: number, z: number): x is number => typeof x === 'number' && x >= a && x <= z
  return { id: design(typeof o.id === 'string' ? o.id : undefined).id, ...((o.mode === 'light' || o.mode === 'dark') && { mode: o.mode }), ...(num(o.hue, 0, 360) && { hue: o.hue }), ...(has(FONTS, o.font) && { font: o.font }), ...(has(PATS, o.pat) && { pat: o.pat }), ...(num(o.size, 0.8, 1.4) && { size: o.size }), ...(num(o.k, 0, 3) && { k: o.k }), ...(has(SHEETS, o.paper) && { paper: o.paper }) }
}
export function applyLook(o0?: Look) {
  const o = clean(o0), now: Look = o ?? { id: teal }, m = modeOf(now, matchMedia('(prefers-color-scheme:dark)').matches), v = vars(now, m), root = document.documentElement
  root.dataset.theme = m; root.dataset.look = now.id; root.dataset.paper = paperOf(now)
  let el = document.getElementById('look'); if (!el) { el = document.createElement('style'); el.id = 'look'; document.head.append(el) }
  const text = css(now, m); if (el.textContent !== text) el.textContent = text
  document.querySelectorAll<HTMLMetaElement>('meta[name=theme-color]').forEach((x) => { x.content = v['--bar'] ?? v['--bg'] })
  try { if (o) localStorage.setItem(SAVED, JSON.stringify(boot(o))); else localStorage.removeItem(SAVED) } catch { /* دون حفظ: يظهر التصميم بعد تحميل التطبيق */ }
}
