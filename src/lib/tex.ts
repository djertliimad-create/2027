import katex from 'katex'
const macros = { '\\nuc': '{}^{#1}_{#2}\\mathrm{#3}' }
const cache = new Map<string, string>()
/** الفاصلة العشرية العربية/الفرنسية: 0,5 تُكتب 0{,}5 حتى لا يضيف KaTeX فراغا */
export const prep = (s: string) => s.replace(/(\d),(?=\d)/g, '$1{,}')
export function tex(src: string, display = false, strict = false): string {
  const key = (display ? 'D' : 'I') + src
  let h = cache.get(key)
  if (!h) {
    h = katex.renderToString(prep(src), { displayMode: display, throwOnError: strict, strict: false, macros: { ...macros }, output: 'html' })
    cache.set(key, h)
  }
  return h
}
