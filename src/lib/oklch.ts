/** حسابات الألوان في فضاء OKLCH: الإضاءة والتشبع والصبغة كما تراها العين، والتباين كما تعرّفه WCAG */
export type LCH = [l: number, c: number, h: number]
const lin = (x: number) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
const gam = (x: number) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)
const rgb = (hex: string) => { const n = parseInt(hex.length === 4 ? hex.slice(1).replace(/./g, '$&$&') : hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map((v) => lin(v / 255)) }
function linear([l, c, h]: LCH) {
  const r = (h * Math.PI) / 180, a = c * Math.cos(r), b = c * Math.sin(r)
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3, M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3, S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S, -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S]
}
/** لون لا تعرضه الشاشة: ننقص تشبعه إلى أن يدخل في مجالها، دون تغيير إضاءته */
export function hex(x: LCH) {
  const l = Math.min(1, Math.max(0, x[0])); let c = x[1], v = linear([l, c, x[2]])
  while (c > 0 && v.some((y) => y < -0.0005 || y > 1.0005)) { c = Math.max(0, c - 0.004); v = linear([l, c, x[2]]) }
  return '#' + v.map((y) => Math.round(Math.min(1, Math.max(0, gam(Math.max(0, y)))) * 255).toString(16).padStart(2, '0')).join('')
}
export function lch(s: string): LCH {
  const [r, g, b] = rgb(s), L = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459945 * b), M = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), S = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const a = 1.9779984951 * L - 2.428592205 * M + 0.4505937099 * S, k = 0.0259040371 * L + 0.7827717662 * M - 0.808675766 * S
  return [0.2104542553 * L + 0.793617785 * M - 0.0040720468 * S, Math.hypot(a, k), ((Math.atan2(k, a) * 180) / Math.PI + 360) % 360]
}
const lum = (s: string) => { const [r, g, b] = rgb(s); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
export const contrast = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
/** يغير إضاءة اللون بأقل قدر ممكن حتى يُقرأ على كل هذه الخلفيات */
export function fit(x: LCH, on: string[], min: number) {
  const dark = lum(on[0]) > 0.18; let l = x[0], s = hex(x)
  while (on.some((b) => contrast(s, b) < min) && l > 0 && l < 1) { l += dark ? -0.005 : 0.005; s = hex([l, x[1], x[2]]) }
  return s
}
/** مزج لونين: k من الثاني */
export const mix = (a: string, b: string, k: number) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(gam(v) * 255 * (1 - k) + gam(y[i]) * 255 * k).toString(16).padStart(2, '0')).join('') }
