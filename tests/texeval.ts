/** يحسب قيمة تعويض عددي مكتوب بـ TeX (الزوايا بالراديان إلا إذا تلاها رمز الدرجة) */
export function texeval(src: string): number {
  const s = src.replace(/\\left|\\right|\\,|\\;|\s/g, (m) => (m.length > 2 ? '' : ' ')).replace(/\\tfrac|\\dfrac/g, '\\frac'); let i = 0
  const ws = () => { while (s[i] === ' ') i++ }
  const eat = (t: string) => { ws(); if (s.startsWith(t, i)) { i += t.length; return true } return false }
  const need = (t: string) => { if (!eat(t)) throw new Error(`«${t}» مفقود عند ${i} في ${src}`) }
  const group = () => { ws(); if (/\d/.test(s[i])) return +s[i++]; need('{'); const v = sum(); need('}'); return v }
  const atom = (): number => {
    ws()
    const m = /^\d+(,\d+)?/.exec(s.slice(i)); if (m) { i += m[0].length; return +m[0].replace(',', '.') }
    if (s[i] === 'e' && s[i + 1] === '^') { i++; return Math.E }
    if (eat('(')) { const v = sum(); need(')'); return v }
    if (eat('[')) { const v = sum(); need(']'); return v }
    if (eat('|')) { const v = sum(); need('|'); return Math.abs(v) }
    if (eat('\\frac')) return group() / group()
    if (eat('\\sqrt')) return Math.sqrt(group())
    if (eat('\\pi')) return Math.PI
    if (eat('\\cos')) return Math.cos(pow()); if (eat('\\tan')) return Math.tan(pow()); if (eat('\\sin')) return Math.sin(pow())
    if (eat('\\ln')) return Math.log(pow()); if (eat('\\log')) return Math.log10(pow())
    throw new Error(`رمز غير معروف عند ${i} في ${src}`)
  }
  const pow = (): number => {
    let v = atom(), k = 0
    while (eat('^')) { if (eat('\\circ')) { v *= Math.PI / 180; continue } if (k++) throw new Error(`أس مزدوج في ${src}`); v **= s[i] === '{' ? group() : +s[i++] }
    return v
  }
  const prod = (): number => {
    let v = pow()
    for (;;) { if (eat('\\times')) v *= eat('-') ? -pow() : pow(); else if (eat('/')) v /= pow(); else { ws(); if (i < s.length && /[\d({[]/.test(s[i]) || /^\\(frac|sqrt|pi|sin|cos|tan|ln|log)/.test(s.slice(i)) || (s[i] === 'e' && s[i + 1] === '^')) v *= pow(); else return v } }
  }
  const sum = (): number => { let v = eat('-') ? -prod() : prod(); for (;;) { if (eat('+')) v += prod(); else if (eat('-')) v -= prod(); else return v } }
  const v = sum(); ws(); if (i < s.length) throw new Error(`بقية غير مقروءة «${s.slice(i)}» في ${src}`); return v
}
