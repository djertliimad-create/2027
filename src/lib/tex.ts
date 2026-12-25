import katex from 'katex'
const macros = { '\\nuc': '{}^{#1}_{#2}\\mathrm{#3}' }
const cache = new Map<string, string>()
/** الفاصلة العشرية العربية/الفرنسية: 0,5 تُكتب 0{,}5 حتى لا يضيف KaTeX فراغا */
export const prep = (s: string) => keep(s.replace(/(\d),(?=\d)/g, '$1{,}'))
/** لا ينكسر السطر قبل قوة العشرة ولا داخل قوسين */
const keep = (s: string) => (s.includes('\\text') ? s : s.replace(/\\times\s*(?=10\^)/g, '\\times\\nobreak ').replace(/\((?:[^(){}]|\{,\})*\)/g, (g) => g.replace(/(\\times|\\cdot|[+-])(?!\\nobreak)(?=[\s\w\\])/g, '$1\\nobreak ')))
export function tex(src: string, display = false, strict = false): string {
  const key = (display ? 'D' : 'I') + src
  let h = cache.get(key)
  if (!h) {
    h = katex.renderToString(prep(src), { displayMode: display, throwOnError: strict, strict: false, macros: { ...macros }, output: 'html' })
    if (cache.size > 6000) cache.clear() // المخابر تولد تعويضات جديدة مع كل حركة
    cache.set(key, h)
  }
  return h
}
/** تقسيم صيغة طويلة عند المواضع الطبيعية (⇒ أو ⇔ أو فراغ بين عبارتين) خارج كل قوس، حتى تنتقل العبارة كاملة إلى السطر الموالي على الشاشات الضيقة */
export function pieces(src: string): string[] {
  const out: string[] = []
  let depth = 0, from = 0
  for (const m of src.matchAll(/\\(?:[a-zA-Z]+|.)|[{}]/g)) {
    const x = m[0], i = m.index
    if (x === '{' || x === '\\left' || x === '\\begin') depth++
    else if (x === '}' || x === '\\right' || x === '\\end') depth--
    else if (!depth && /^\\(Rightarrow|iff|Leftrightarrow|q?quad)$/.test(x)) {
      if (x.endsWith('quad') && /^\s*\\[RLi][a-z]+$/.test(src.slice(from, i).trimEnd())) continue // فراغ بعد السهم مباشرة: يبقى السهم مع ما يليه
      out.push(src.slice(from, i)); from = x.endsWith('quad') ? i + x.length : i
    }
  }
  return [...out, src.slice(from)].map((s) => s.trim()).filter(Boolean)
}
