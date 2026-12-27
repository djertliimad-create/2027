/** يقرأ عناوين الدروس والتمارين والقوانين من ملفاتها عند البناء، فلا تحمل الصفحة الأولى نصوصها وحلولها: import … from 'virtual:catalog' */
import { readFileSync, readdirSync } from 'node:fs'
import type { Plugin } from 'vite'

const ID = 'virtual:catalog', dir = new URL('../src/content/', import.meta.url).pathname
export function catalog(): Plugin {
  const read = (f: string) => readFileSync(dir + f, 'utf8'), heads = (raw: string, tag: string) => raw.split(new RegExp(`^${tag} `, 'm')).slice(1).map((c) => [c.split('\n')[0].split('|').map((s) => s.trim()), c] as const)
  const files = () => ['exercises', 'x1', 'x2', 'x3', 'x4', 'x5', 'x6', 'x7', ...readdirSync(dir + 'bac').filter((f) => /^b\d\d\.md$/.test(f)).sort().reverse().map((f) => `bac/${f.slice(0, -3)}`)]
  return {
    name: 'catalog', resolveId: (id) => (id === ID ? '\0' + ID : undefined),
    load(id) {
      if (id !== '\0' + ID) return
      const ls = [1, 2, 3, 4, 5, 6, 7].flatMap((n) => { this.addWatchFile(`${dir}u${n}.md`); return heads(read(`u${n}.md`), '@lesson').map(([h]) => [n, ...Array.from({ length: 7 }, (_, i) => h[i] ?? '')]) })
      const ex = files().flatMap((f) => { this.addWatchFile(`${dir}${f}.md`); return heads(read(f + '.md'), '@ex').map(([h, c]) => { const q = [...c.matchAll(/^@q ([\d.,]+)/gm)].map((m) => +m[1].replace(',', '.')); return [f, q.length, q.reduce((a, b) => a + b, 0), ...Array.from({ length: 8 }, (_, i) => h[i] ?? '')] }) })
      this.addWatchFile(dir + 'formulas.md')
      const fs = heads(read('formulas.md'), '@unit').flatMap(([, c]) => { const [h, ...xs] = c.trim().split('\n'); return xs.map((l) => [l.split('|')[0].trim(), h]) })
      return `export const L=${JSON.stringify(ls)},E=${JSON.stringify(ex)},F=${JSON.stringify(fs)}`
    },
  }
}
