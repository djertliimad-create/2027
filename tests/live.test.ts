import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { gap } from '../src/lib/num'
import { tex } from '../src/lib/tex'
import { LIST, liveKey, loadLive } from '../src/live'
import { asked, asks, base, fresh, lines, pack, parts, solve, steps, text, unit, unpack, words, type Live, type Lives, type Out, type P, type Row } from '../src/live/kit'
import { texeval } from './texeval'

const units = [...new Set(LIST.map((m) => m.n))], all: Record<number, Lives> = Object.fromEntries(await Promise.all(units.map(async (n) => [n, await loadLive(n)])))
/** كل اختيارات القوائم معا */
const opts = (l: Live): P[] => l.ps.filter((d) => d.opt).reduce<P[]>((xs, d) => xs.flatMap((p) => d.opt!.map((_, i) => ({ ...p, [d.k]: i }))), [base(l)])
/** قيم كثيرة: الأصل، والاختيارات، وأعداد جديدة، وطرفا كل مجال */
const cases = (l: Live) => {
  const b = base(l), ends = l.ps.filter((d) => !d.opt).flatMap((d) => d.r.map((v) => ({ ...b, [d.k]: v })))
  const os = opts(l).filter((p) => !solve(l, p).bad), few = os.length > 12 ? os.filter((_, i) => i % Math.ceil(os.length / 12) === 0) : os
  return [...os, ...few.flatMap((p) => Array.from({ length: Math.ceil(24 / few.length) }, (_, i) => fresh(l, i + 1, p))), ...ends].filter((p) => !solve(l, p).bad)
}
const said = (rs: Row[]) => rs.flatMap((r) => ('f' in r ? [r.t] : 'say' in r ? [r.say] : 'eq' in r ? [`$${r.eq}$`, r.note ?? ''] : r.tab.flat()))
const strict = (s: string) => { const p = s.split('$'); expect(p.length % 2, s).toBe(1); p.forEach((x, i) => { if (i % 2) tex(x, false, true) }) }
const rows = (o: Out) => [...(o.given ?? []), ...o.qs.flatMap((q) => q.a)]
const src = (n: number) => { const s = readFileSync(`src/content/p${n}.md`, 'utf8'), cut = (k: string) => s.split(`\n@${k}`)[1]?.split(/\n@(?:summary|data|ideas|apps)\b/)[0] ?? ''; return { apps: [...cut('apps').matchAll(/^:::app (\d+)\./gm)].map((m) => +m[1]), ideas: cut('ideas') } }
const link = (l: Live, p: P) => pack(l, { p, hide: [], nosol: false })

for (const n of units) describe(`الوحدة ${n}`, () => {
  const { apps } = src(n)
  it('الفهرس والملف متطابقان', () => { expect(LIST.filter((m) => m.n === n).map((m) => m.id).sort()).toEqual(Object.keys(all[n]).sort()) })
  for (const m of LIST.filter((x) => x.n === n)) {
    const l = all[n][m.id]; if (!l) continue
    it(`${m.id}: الحساب`, () => {
      const xs = cases(l); expect(xs.length).toBeGreaterThan(8)
      expect(solve(l, base(l)).bad).toBeUndefined()
      for (const p of xs) {
        const o = l.do(p), at = `${m.id} ${link(l, p)}`
        for (const s of steps(o)) {
          expect(Number.isFinite(s.v), `${at}: ${s.f}`).toBe(true)
          if (!s.n) continue
          const v = texeval(s.n), d = Math.abs(v - s.v) / Math.max(Math.abs(s.v), s.ref ?? 0, 1e-30)
          expect(d, `${at}: ${s.f} = ${s.n} = ${v} لا ${s.v}`).toBeLessThan(s.ref || s.sig ? 0.03 : 0.006)
        }
        for (const c of o.checks ?? []) expect(gap(c), `${at}: ${c.t} ${c.a[1]} / ${c.b[1]}`).toBeLessThan(c.why ? 1.5 : 0.01)
        expect(JSON.stringify(o).match(/NaN|undefined|Infinity/), at).toBeNull()
      }
    })
    it(`${m.id}: الكتابة`, () => {
      const seen = new Set<string>(), one = (s: string) => { if (!seen.has(s)) { seen.add(s); strict(s) } }
      l.ps.forEach((d) => { one(d.t); if (d.s) one(`$${d.s}$`); if (d.u) one(`$1${unit(d.u)}$`); d.opt?.forEach(one); expect(d.v >= d.r[0] && d.v <= d.r[1], d.k).toBe(true) })
      for (const p of cases(l)) {
        const o = l.do(p), rs = rows(o); one(text(l, p)); one(text(l, p, l.ps.map((d) => d.k))); said(rs).forEach(one)
        o.qs.forEach((q) => { one(q.q); asked(q).forEach((t) => { one(`$${t.sym}$`); if (t.unit) one(`$${t.unit}$`) }) })
        steps(o).forEach((s) => one(`$${s.f}${s.n ? `=${s.n}` : ''}$`)); o.checks?.forEach((c) => { one(c.t); one(`$${c.a[0]}=${c.b[0]}$`) })
        lines(rs).split('\n').forEach((x) => { if (x.startsWith('$$')) tex(x.split('$$')[1], true, true) })
      }
      parts(words(l, base(l))).forEach((x) => { if (typeof x !== 'string') expect(l.ps.some((d) => d.k === x.k), x.k).toBe(true) })
      expect([...seen].filter((s) => /[—–]|\d\.\d/.test(s))).toEqual([])
    })
    it(`${m.id}: الأسئلة والرابط والبيان`, () => {
      const b = base(l), o = l.do(b); expect(o.qs.some((q) => asked(q).length), 'سؤال واحد على الأقل يُكتب جوابه').toBe(true)
      if (l.ps.some((d) => !d.opt && !d.fix) && steps(o).some((s) => s.key && !/pH|pK|\\theta/.test(s.key))) expect(asks(l, b).length, 'ماذا لو').toBeGreaterThan(0)
      for (let i = 1; i < 6; i++) { const p = fresh(l, i); expect(p, `أعداد جديدة ${i}`).not.toEqual(b); expect(unpack(l, pack(l, { p, hide: [l.ps[0].k], nosol: true }))).toEqual({ p, hide: [l.ps[0].k], nosol: true }) }
      expect(link(l, b)).toBe('o')
      for (const p of cases(l)) {
        const g = l.do(p).g, at = `${m.id} ${link(l, p)}`; if (!g) continue
        for (const a of [g.x, g.y]) expect(a[2] > (a[3] ?? 0) && Number.isFinite(a[2]) && Number.isFinite(a[3] ?? 0), `${at}: محور ${JSON.stringify(a)}`).toBe(true)
        const top = (a: [string, string, number, number?]) => a[2] + 0.02 * (a[2] - (a[3] ?? 0))
        g.mk?.forEach((q) => expect(q.x <= top(g.x) && q.y <= top(g.y), `${at}: قراءة خارج البيان ${JSON.stringify(q)} ${JSON.stringify([g.x, g.y])}`).toBe(true))
        for (const c of g.c) { const [a, z] = c.r ?? [g.x[3] ?? 0, g.x[2]]; for (let i = 0; i <= 20; i++) expect(Number.isFinite(c.f(a + ((z - a) * i) / 20)), `${at}: منحنى ${c.n ?? ''}`).toBe(true) }
      }
      if (m.app) expect(apps[m.app - 1], `التطبيق ${m.app}`).toBe(m.app)
      expect(liveKey(m)).toMatch(/^(ex|app|idea)-[a-z0-9-]{1,60}$/)
    })
  }
})
it('كل فكرة تشير إلى رقم موجود، والمعرّفات فريدة', () => {
  expect(new Set(LIST.map((m) => m.id)).size).toBe(LIST.length)
  for (const m of LIST) m.ideas?.forEach((i) => expect(new RegExp(`(^|\\n)[^\\n]{0,12}\\b${i}\\.\\s`).test(src(m.n).ideas), `${m.id}: الفكرة ${i}`).toBe(true))
})
