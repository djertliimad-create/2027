/** نسخة الخادم: الملفات العامة دون حلول ولا أفكار، والنصوص الكاملة في مجلد vault/ الذي يُضم إلى الخادم وحده ولا يدخل dist */
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import type { Plugin } from 'vite'
import { openEx, openParts, openTeach, type Packs } from '../src/lib/strip.ts'

const root = new URL('..', import.meta.url).pathname, dir = `${root}src/content/`
/** اسم النص في الخزنة من مسار ملفه، أو null إذا كان الملف مفتوحا كله */
export const nameOf = (f: string) => (/^(exercises|x[1-7]|bac\/b\d\d)\.md$/.test(f) ? `x/${f.slice(0, -3)}` : /^p[1-7]\.md$/.test(f) ? `p/${f[1]}` : /^teach\/t[1-7b]\.md$/.test(f) ? `t/${f.slice(6, -3)}` : null)
export const packs = (): Packs => Object.fromEntries((readdirSync(dir, { recursive: true }) as string[]).sort().flatMap((f) => { const n = nameOf(f); return n ? [[n, readFileSync(dir + f, 'utf8')]] : [] }))
export const opened = (name: string, raw: string) => (name[0] === 'x' ? openEx : name[0] === 'p' ? openParts : openTeach)(raw)
/** بصمة كل نص: نسخة محفوظة في جهاز المشترك تُستبدل حين يتغير نصها */
export const marks = (ps: Packs) => Object.fromEntries(Object.entries(ps).map(([k, v]) => [k, createHash('sha256').update(v).digest('hex').slice(0, 10)]))
export function vault(): Plugin {
  return {
    name: 'vault', enforce: 'pre',
    load(id) { const [f, q] = id.split('?'), n = q === 'raw' && f.startsWith(dir) ? nameOf(f.slice(dir.length)) : null; if (n) { this.addWatchFile(f); return `export default ${JSON.stringify(opened(n, readFileSync(f, 'utf8')))}` } },
    writeBundle() {
      const ps = packs(), file = (k: string) => `${k.replace(/\//g, '-')}.txt`; mkdirSync(`${root}vault`, { recursive: true })
      for (const [k, v] of Object.entries(ps)) writeFileSync(`${root}vault/${file(k)}`, v)
      writeFileSync(`${root}vault/index.js`, `${Object.keys(ps).map((k, i) => `import v${i} from './${file(k)}'`).join('\n')}\nexport default {${Object.keys(ps).map((k, i) => `${JSON.stringify(k)}:v${i}`).join()}}\n`)
    },
  }
}
