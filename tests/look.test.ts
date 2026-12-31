import { readFileSync } from 'fs'
import { expect, test } from 'vitest'
import { boot, clean, CORNERS, DESIGNS, DK, FONTS, HUES, patInk, PATS, SHEETS, SIZES, UNIT_HUES, vars, type Look, type Mode } from '../src/lib/look'
import { contrast, fit, hex, lch } from '../src/lib/oklch'

const MODES: Mode[] = ['light', 'dark'], css = readFileSync('src/styles.css', 'utf8')
/** كل ما يمكن أن يختاره التلميذ من الألوان: التصميم كما هو، ثم بكل صبغة */
const all: [Look, Mode][] = [...DESIGNS.flatMap((d) => MODES.flatMap((m) => Object.keys(PATS).map((pat): [Look, Mode] => [{ id: d.id, pat: pat as Look['pat'] }, m]))), ...DESIGNS.flatMap((d) => MODES.flatMap((m) => [undefined, ...HUES.map(([, h]) => h), ...Array.from({ length: 12 }, (_, i) => i * 30 + 7)].map((hue): [Look, Mode] => [{ id: d.id, ...(hue !== undefined && { hue }) }, m])))]

test('OKLCH: ذهاب وعودة دون تغيير اللون', () => { for (const x of ['#0f6b6b', '#c06325', '#ffffff', '#000000', '#d2c0f5', '#213132']) expect(hex(lch(x))).toBe(x) })
test('التباين كما تعرّفه WCAG', () => { expect(contrast('#000', '#fff')).toBeCloseTo(21, 5); expect(contrast('#777777', '#ffffff')).toBeCloseTo(4.48, 2); expect(contrast(fit([0.8, 0.1, 200], ['#ffffff'], 4.5), '#ffffff')).toBeGreaterThanOrEqual(4.5) })
test('التصميم الأصلي لا يتغير: ألوانه في look.ts هي ألوان styles.css', () => {
  const root = css.slice(0, css.indexOf('}')), dark = css.slice(css.indexOf('[data-theme=dark]{'))
  for (const [m, src] of [['light', root], ['dark', dark.slice(0, dark.indexOf('}'))]] as const) for (const [k, v] of Object.entries(vars({ id: 'massar' }, m))) if (/^--(bg|dotc|panel|ink|mut|line|fill|sel|onsel|soft|softink|link|btn|btnink|s\d|axis|water|glass|steel|good|goodbg|bad|badbg|tip|dk|veil|pveil|day|sh)$/.test(k)) { if (k === '--dk' && m === 'dark') continue; expect(src, `${m} ${k}`).toContain(`${k}:${v};`.replace(/;$/, '')) }
  UNIT_HUES.forEach((u, i) => u.forEach((x, j) => expect(css).toContain(`--u${i + 1}${['', 's', 'd'][j]}:${x}`)))
})
test('كل تصميم يعرّف نفس المتغيرات، وكل قيمة صالحة', () => {
  const need = Object.keys(vars({ id: 'karras' }, 'light')).filter((k) => !/bar/.test(k))
  for (const d of DESIGNS.slice(1)) for (const m of MODES) { const v = vars({ id: d.id }, m); for (const k of need) expect(v[k], `${d.id} ${m} ${k}`).toBeTruthy(); expect(JSON.stringify(v)).not.toMatch(/NaN|undefined/) }
  expect(new Set(DESIGNS.map((d) => d.id)).size).toBe(DESIGNS.length); expect(new Set(DESIGNS.map((d) => d.name)).size).toBe(DESIGNS.length)
})
test('الكتابة مقروءة في كل تصميم وكل لون، وفوق الخلفية المرسومة أيضا', () => {
  const low: string[] = [], need = (o: Look, m: Mode, a: string, b: string, min: number) => { const v = vars(o, m), x = v[a] ?? a, y = b === 'pat' ? patInk(v, m) : (v[b] ?? b), c = contrast(x, y); if (c < min) low.push(`${o.id} ${m} ${o.hue ?? o.pat ?? ''} ${a} على ${b}: ${c.toFixed(2)}`) }
  for (const [o, m] of all) {
    for (const b of ['--bg', '--panel', '--fill', 'pat']) { need(o, m, '--ink', b, 7); if (b !== 'pat' || (vars(o, m)['--pat'] ?? 'none') !== 'none') { need(o, m, '--mut', b, 4.5); need(o, m, '--link', b, 4.5) } }
    need(o, m, '--onsel', '--sel', 4.5); need(o, m, '--btnink', '--btn', 4.5); need(o, m, '--softink', '--soft', 4.5); need(o, m, '--ink', '--tip', 4.5)
    need(o, m, '--good', '--goodbg', 4.5); need(o, m, '--bad', '--badbg', 4.5); need(o, m, '--good', '--panel', 4.5); need(o, m, '--bad', '--panel', 4.5)
    if (vars(o, m)['--bar']) need(o, m, '--barink', '--bar', 4.5)
    for (const k of ['--s1', '--s2', '--s3', '--s4', '--s5']) need(o, m, k, '--panel', 3)
    // المختار يظهر على البطاقة والخلفية
    need(o, m, '--sel', '--panel', 3); need(o, m, '--sel', '--bg', 3)
    for (let i = 1; i <= 7; i++) { need(o, m, DK, `--u${i}`, 4.5); need(o, m, DK, `--u${i}s`, 4.5); need(o, m, `--u${i}d`, `--u${i}s`, 4.5) }
  }
  expect(low.slice(0, 40)).toEqual([])
})
test('«الواضح جدا»: تباين 7 على الأقل', () => { for (const m of MODES) { const v = vars({ id: 'wadih' }, m); for (const a of ['--ink', '--mut', '--link']) for (const b of ['--bg', '--panel', '--fill']) expect(contrast(v[a], v[b]), `${m} ${a} ${b}`).toBeGreaterThanOrEqual(7); expect(contrast(v['--btnink'], v['--btn'])).toBeGreaterThanOrEqual(7) } })
test('كل اختيار في الصفحة يغيّر شيئا', () => {
  const o: Look = { id: 'bahr' }, base = JSON.stringify(vars(o, 'light')), diff = (p: Partial<Look>) => JSON.stringify(vars({ ...o, ...p }, 'light')) !== base
  for (const f of Object.keys(FONTS)) expect(diff({ font: f as Look['font'] })).toBe(f !== 'cairo')
  for (const p of Object.keys(PATS)) expect(diff({ pat: p as Look['pat'] })).toBe(p !== 'waves')
  for (const [, k] of CORNERS) expect(diff({ k })).toBe(true); for (const [, z] of SIZES.slice(1)) expect(diff({ size: z })).toBe(true); for (const [, h] of HUES) expect(diff({ hue: h })).toBe(true)
})
test('حفظ تالف أو من نسخة أخرى: يبقى المعروف فقط', () => {
  expect(clean(undefined)).toBeUndefined(); expect(clean({ id: 'x', k: 'y', hue: NaN, font: 'toString', mode: 'red', size: 9, pat: '}*{', paper: 3 })).toEqual({ id: 'massar' })
  const o: Look = { id: 'bahr', mode: 'dark', hue: 40, font: 'kitab', pat: 'dots', size: 1.1, k: 0.4, paper: 'cream' }; expect(clean({ ...o })).toEqual(o)
})
test('النسخة المحفوظة قبل ظهور الصفحة: تصميم واحد لا يتجاوز بضعة كيلوبايت', () => {
  for (const d of DESIGNS) for (const paper of Object.keys(SHEETS)) { const s = JSON.stringify(boot({ id: d.id, paper: paper as Look['paper'] })); expect(s.length).toBeLessThan(16000); expect(s).not.toContain('</') }
})
