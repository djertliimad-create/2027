/** معادلات يكتبها الأستاذ: v0*cos(a)*t ، E(1-exp(-t/(R*C))). تُحوَّل إلى دوال عادية دون eval، والرموز المسموحة معروفة مسبقا */
export type Vars = Record<string, number>
export type Fun = (v: Vars) => number
export class ExprError extends Error { constructor(m: string, public at: number) { super(m) } }
const FN: Record<string, (x: number) => number> = { sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, exp: Math.exp, ln: Math.log, log: Math.log10, sqrt: Math.sqrt, abs: Math.abs }
const FN2: Record<string, (a: number, b: number) => number> = { min: Math.min, max: Math.max }
export const RESERVED = ['t', 'pi', 'e', ...Object.keys(FN), ...Object.keys(FN2)]
const AR = '٠١٢٣٤٥٦٧٨٩', SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', LETTER = /[a-zA-Zα-ωΑ-Ω]/
/** names: رموز المقادير التي عرّفها الأستاذ. الزمن t معروف دائما */
export function compile(src: string, names: string[]): Fun {
  const s = src.replace(/[٠-٩]/g, (c) => String(AR.indexOf(c))).replace(/⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => `^(${[...m].map((c) => (c === '⁻' ? '-' : SUP.indexOf(c))).join('')})`).replace(/[×·∙]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/√/g, 'sqrt').replace(/π/g, 'pi')
  if (s.length > 300) throw new ExprError('المعادلة طويلة جدا', 300)
  let i = 0, deep = 0
  const known = [...new Set([...names, 't', 'pi', 'e', ...Object.keys(FN), ...Object.keys(FN2)])].sort((a, b) => b.length - a.length)
  const fail = (m: string): never => { throw new ExprError(m, i) }, ws = () => { while (/\s/.test(s[i] ?? '')) i++ }, eat = (c: string) => { ws(); if (s[i] === c) { i++; return true } return false }
  function atom(): Fun {
    ws(); const n = /^(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:[eE][+-]?\d+)?/.exec(s.slice(i))
    if (n) { i += n[0].length; const v = +n[0].replace(',', '.'); return () => v }
    if (eat('(')) { if (++deep > 40) fail('أقواس كثيرة'); const f = sum(); if (!eat(')')) fail('قوس لم يُغلق'); deep--; return f }
    if (!LETTER.test(s[i] ?? '')) return fail(i < s.length ? `رمز غير مفهوم: ${s[i]}` : 'المعادلة ناقصة')
    const w = known.find((k) => s.startsWith(k, i)), word = /^[a-zA-Zα-ωΑ-Ω0-9]+/.exec(s.slice(i))![0]
    if (!w) return fail(`الرمز ${word} غير معرّف في جدول المقادير`)
    i += w.length
    if (names.includes(w)) return (v) => v[w]
    if (w === 't') return (v) => v.t
    if (w === 'pi') return () => Math.PI
    if (w === 'e') return () => Math.E
    ws()
    if (w in FN2) { if (!eat('(')) fail(`اكتب ${w}(أ ; ب)`); const a = sum(); if (!eat(';')) fail(`اكتب ${w}(أ ; ب)`); const b = sum(); if (!eat(')')) fail('قوس لم يُغلق'); return (v) => FN2[w](a(v), b(v)) }
    if (s[i] !== '(') return fail(`اكتب القوس بعد ${w}`)
    const g = FN[w], x = atom(); return (v) => g(x(v))
  }
  const expo = (): Fun => { if (eat('-')) { const f = pow(); return (v) => -f(v) } eat('+'); return pow() }
  function pow(): Fun { const a = atom(); if (eat('^')) { const b = expo(); return (v) => a(v) ** b(v) } return a }
  function unary(): Fun { if (eat('-')) { const f = unary(); return (v) => -f(v) } if (eat('+')) return unary(); return pow() }
  function prod(): Fun { let a = unary(); for (;;) { const x = a; if (eat('*')) { const b = unary(); a = (v) => x(v) * b(v) } else if (eat('/')) { const b = unary(); a = (v) => x(v) / b(v) } else { ws(); if (i < s.length && /[\d(a-zA-Zα-ωΑ-Ω]/.test(s[i])) { const b = pow(); a = (v) => x(v) * b(v) } else return a } } }
  function sum(): Fun { let a = prod(); for (;;) { const x = a; if (eat('+')) { const b = prod(); a = (v) => x(v) + b(v) } else if (eat('-')) { const b = prod(); a = (v) => x(v) - b(v) } else return a } }
  ws(); if (!s.trim()) fail('اكتب المعادلة')
  const f = sum(); ws(); if (i < s.length) fail(s[i] === ')' ? 'قوس زائد' : `رمز غير مفهوم: ${s[i]}`)
  return f
}
/** رمز مقدار صالح: حرف ثم حروف أو أرقام، حتى 5 */
export const badName = (k: string, others: string[]) => (!/^[a-zA-Zα-ωΑ-Ω][a-zA-Zα-ωΑ-Ω0-9]{0,4}$/.test(k) ? 'حرف لاتيني أو يوناني، ثم حروف أو أرقام' : RESERVED.includes(k) ? `الرمز ${k} محجوز` : others.includes(k) ? `الرمز ${k} مكرر` : '')
