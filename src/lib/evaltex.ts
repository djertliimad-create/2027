/** يعيد حساب المساويات العددية المكتوبة بـ LaTeX: يقارن كل طرفين متتاليين مكتوبين بالأرقام فقط. يفحص محتوى التطبيق في الاختبارات، وأجوبة الأستاذ الذكي أمام التلميذ */
const DEG = Math.PI / 180
class Skip extends Error {}
/** قيمة تعبير مكتوب بالأرقام فقط، أو Skip إذا كان فيه رمز */
function evaluate(src: string): number {
  let s = src, i = 0
  const ws = () => { while (s[i] === ' ' || s[i] === '~') i++ }
  const eat = (t: string) => { ws(); if (s.startsWith(t, i)) { i += t.length; return true } return false }
  const need = (t: string) => { if (!eat(t)) throw new Skip() }
  const arg = (): number => { ws(); if (s[i] === '{') { i++; const v = sum(); need('}'); return v } if (/\d/.test(s[i] ?? '')) return +s[i++]; return atom() }
  const angle = (): number => { ws(); let v: number; if (s[i] === '(' || s[i] === '{') v = atom(); else v = number(); if (eat('^\\circ') || eat('^{\\circ}')) return v * DEG; throw new Skip() }
  const number = (): number => { ws(); const m = /^\d+([.,]\d+)?/.exec(s.slice(i)); if (!m) throw new Skip(); i += m[0].length; return +m[0].replace(',', '.') }
  function atom(): number {
    ws()
    if (/\d/.test(s[i] ?? '')) return number()
    if (s[i] === 'e' && s[i + 1] === '^') { i++; return Math.E }
    if (eat('(')) { const v = sum(); need(')'); return v }
    if (eat('[')) { const v = sum(); need(']'); return v }
    if (eat('{')) { const v = sum(); need('}'); return v }
    if (eat('\\lvert')) { const v = sum(); need('\\rvert'); return Math.abs(v) }
    if (eat('\\frac')) { const a = arg(), b = arg(); return a / b }
    if (eat('\\sqrt')) { let n = 2; if (eat('[')) { n = sum(); need(']') } return Math.pow(arg(), 1 / n) }
    if (eat('\\pi')) return Math.PI
    for (const [n, f] of [['\\sin', Math.sin], ['\\cos', Math.cos], ['\\tan', Math.tan]] as [string, (x: number) => number][]) if (eat(n)) { const p = eat('^2') ? 2 : 1; return f(angle()) ** p }
    if (eat('\\ln')) return Math.log(pow()); if (eat('\\log')) return Math.log10(pow())
    throw new Skip()
  }
  function pow(): number { let v = atom(); while (eat('^')) { ws(); if (s.startsWith('\\circ', i) || s.startsWith('{\\circ}', i)) throw new Skip(); let e: number; if (s[i] === '{') { i++; e = sum(); need('}') } else e = +s[i++]; v = v ** e } return v }
  function prod(): number { let v = eat('-') ? -pow() : (eat('+'), pow()); for (;;) { if (eat('\\times') || eat('\\cdot')) v *= eat('-') ? -pow() : pow(); else if (eat('/')) v /= pow(); else { ws(); if (i < s.length && /[\d({\\[]/.test(s[i]) && !/^\\r|^\\/.test(s.slice(i, i + 2)) || /^\\(frac|sqrt|pi|sin|cos|tan|ln|log)/.test(s.slice(i))) v *= pow(); else return v } } }
  function sum(): number { let v = prod(); for (;;) { ws(); if (s[i] === '+') { i++; v += prod() } else if (s[i] === '-') { i++; v -= prod() } else return v } }
  const v = sum(); ws(); if (i < s.length || !Number.isFinite(v)) throw new Skip(); return v
}
export const UNIT = /\\mathrm\{((?:[^{}]|\{[^{}]*\})*)\}((?:\^\{?-?\d+\}?)?)/g
// وحدة بلا قوسين (\mathrm V)، أو مكتوبة نصا بعد العدد (368\ \text{jours})
export const clean = (t: string) => t.replace(/\\mathrm\s*([A-Za-z])(?![A-Za-z])/g, '\\mathrm{$1}').replace(/(\d(?:\s|~|\\[,;: ])*)\\text\{([^{}]*)\}/g, '$1\\mathrm{$2}').replace(/\\(?:left|right|displaystyle)(?![a-z])/g, '').replace(/\\[dt]frac/g, '\\frac').replace(/\\(?:,|;|!|:| )/g, ' ')
  .replace(/\\overrightarrow\{[^}]*\}|\\vec\s*\w/g, 'V').replace(/\{#\w+\}/g, '')
export const bare = (t: string) => t.replace(UNIT, '§').replace(/\\%/g, '').replace(/\\cdot\s*§/g, '').replace(/§(\s*\/\s*§)*/g, '')
/** بادئة أو وحدة تفسر فرقا بقوة عشرة أو بعامل زمني */
const conv = (t: string) => t.includes('\\%') || [...t.matchAll(UNIT)].some((m) => /(^|[\s\\/,(])(m(mol|L|J|S|A|V|s|g|m|H|W)|k(g|J|m|W|Pa|V)|M(eV|W|Pa)|h|hPa|nm|cm|bar|atm|eV|min|u|L|g|mol|km|ans|jours|j|°)/.test(m[1].replace(/\\mu|\\Omega/g, 'mm')))
const units = (t: string) => [...t.matchAll(UNIT)].map((m) => m[1].trim() + m[2]).join(' ')
/** معادلة تفاعل كيميائي وليست مساواة عددية */
const chem = (t: string) => /[A-Z][a-z]?(_\d|\^\{?\d?[+-])/.test([...t.matchAll(UNIT)].map((m) => m[1]).join(' '))
const close = (v: number, w: number, tw: string) => { if (Math.abs(v - w) <= 0.021 * Math.abs(w) || Math.abs(v - w) < 1e-9) return true; const m = /^-?\s*(\d+)(?:,(\d+))?(?:\s*\\times\s*10\^(?:\{(-?\d+)\}|(\d)))?\s*$/.exec(tw.trim()); return !!m && Math.abs(v - w) <= 0.52 * 10 ** (+(m[3] ?? m[4] ?? 0) - (m[2]?.length ?? 0)) }
export interface Bad { tex: string; got: number; said: string }
/** كل المساويات في صيغة واحدة: عدد ما فُحص، وما لم يتحقق. فرق تفسره بادئة أو وحدة زمن لا يُحسب خطأ */
export function equalities(tex: string): { n: number; bad: Bad[] } {
  const bad: Bad[] = []; let n = 0
  // 10\,000 عدد واحد
  for (const chunk of clean(tex.replace(/\{,\}/g, ',').replace(/(\d)(?:\\[,; ]|~)(?=\d{3}(?!\d))/g, '$1')).split(/\\(?:Rightarrow|Longrightarrow|Leftrightarrow|implies|iff|to|qquad|quad|text\{[^}]*\})|;|:/)) {
    if (chem(chunk) && /[+]/.test(chunk)) continue
    const raws = chunk.split(/=|\\approx|\\simeq/), txt = raws.map(bare)
    const sides = txt.map((t) => { try { return evaluate(t.trim()) } catch (e) { if (e instanceof Skip) return NaN; throw e } })
    sides.forEach((v, i) => {
      const w = sides[i + 1]; if (i + 1 >= sides.length || Number.isNaN(v) || Number.isNaN(w)) return
      n++; if (close(v, w, txt[i + 1])) return
      // 1 u = …kg، و 9650 s = 2 h 41 min: وحدتان مختلفتان، لا نحكم عليهما بالعدد وحده
      const a = units(raws[i]), b = raws.slice(i + 1).map(units).find(Boolean), diff = a && b && a !== b
      const r = Math.abs(v / w), l = Math.log10(r), ten = Math.abs(l - Math.round(l)) < 0.012, time = [3600, 60, 86400, 3.6].some((u) => Math.abs(r / u - 1) < 0.02 || Math.abs(r * u - 1) < 0.02)
      if (!((ten || time || /eV/.test(chunk)) && (conv(raws[i]) || conv(raws[i + 1])))) if (diff) n--; else bad.push({ tex: tex.trim(), got: v, said: raws[i + 1].trim() })
    })
  }
  return { n, bad }
}
const MATH = /\$\$([\s\S]*?)\$\$|\$([^$\n]+)\$/g
/** كل الصيغ في نص: { n, bad } مع مكان كل صيغة */
export function recheck(src: string): { n: number; bad: (Bad & { at: number })[] } {
  let n = 0; const bad: (Bad & { at: number })[] = []
  for (const m of src.matchAll(MATH)) { const r = equalities(m[1] ?? m[2]); n += r.n; bad.push(...r.bad.map((b) => ({ ...b, at: m.index }))) }
  return { n, bad }
}
