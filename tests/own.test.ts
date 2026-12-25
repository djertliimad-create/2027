import { describe, expect, it } from 'vitest'
import { compile } from '../src/lib/expr'
import { TEMPLATES, blank, check, clean, defOf, fromLab, motion, pack, right, startOf, unpack, type Own } from '../src/lib/own'
import { SIMS } from '../src/sims/defs'

const f = (s: string, v: Record<string, number> = {}) => compile(s, Object.keys(v).filter((k) => k !== 't'))({ t: 0, ...v })
const own = (k: string): Own => ({ ...TEMPLATES.find((x) => x.key === k)!.own, id: 'x', at: 0 })
describe('معادلات الأستاذ', () => {
  it('الأولويات والضرب الضمني والأسس', () => {
    expect(f('2+3*4^2')).toBe(50); expect(f('-2^2')).toBe(-4); expect(f('2^-1')).toBe(0.5); expect(f('2^3^2')).toBe(512); expect(f('1/2/4')).toBe(0.125); expect(f('10-3-2')).toBe(5)
    expect(f('2t+0,5', { t: 3 })).toBe(6.5); expect(f('v0t', { v0: 4, t: 2 })).toBe(8); expect(f('g t²/2', { g: 10, t: 3 })).toBe(45); expect(f('3(1+1)(2)')).toBe(12); expect(f('E(1-exp(-t/(R*C)))', { E: 6, R: 2, C: 5, t: 10 })).toBeCloseTo(6 * (1 - Math.exp(-1)), 12)
    expect(f('max(2 ; -1)*min(3;5)')).toBe(6); expect(f('√(16)+ln(e)+log(100)')).toBe(7); expect(f('sin(pi/2)')).toBe(1); expect(f('N0*2^(-t/T0)', { N0: 800, T0: 8, t: 24 })).toBeCloseTo(100, 9)
  })
  it('رمز الأستاذ أسبق من الثابت، والأطول أسبق', () => { expect(f('e', { e: 5 })).toBe(5); expect(f('v+v0', { v: 1, v0: 10 })).toBe(11); expect(f('ω*t', { ω: 3, t: 2 })).toBe(6) })
  it('الأخطاء بالعربية وفي مكانها', () => {
    const m = (s: string, n: string[] = []) => { try { compile(s, n); return '' } catch (e) { return (e as Error).message } }
    expect(m('v*t')).toContain('v غير معرّف'); expect(m('(1+2')).toBe('قوس لم يُغلق'); expect(m('1+2)')).toBe('قوس زائد'); expect(m('sin t')).toContain('القوس بعد sin'); expect(m('')).toBe('اكتب المعادلة'); expect(m('2+')).toBe('المعادلة ناقصة'); expect(m('alert(1)')).toContain('غير معرّف'); expect(m('constructor')).toContain('غير معرّف'); expect(m('('.repeat(200))).toBe('أقواس كثيرة')
  })
})
describe('محاكاة الأستاذ', () => {
  it('كل القوالب تعمل في كل حدود مقاديرها', () => {
    for (const x of TEMPLATES) {
      const o: Own = { ...x.own, id: 'x', at: 0 }, d = defOf(o)!; expect([x.key, check(o).bad]).toEqual([x.key, []])
      for (const pick of ['min', 'def', 'max'] as const) { const p = Object.fromEntries(o.ps.map((y) => [y.k, y[pick]])), T = d.timeline!.max(p); expect(T).toBeGreaterThan(0); for (const t of [0, T / 3, T]) { for (const r of d.readouts(p, t)) expect(r.value).not.toMatch(/NaN|Infinity|∞/); for (const c of d.charts(p, t)) for (const s of c.series) expect(Number.isFinite(s.f(t))).toBe(true) } }
      for (const q of x.own.qs) if (q.v !== undefined) expect(right(q, String(q.v))).toBe(true)
    }
    for (const k of ['move', 'vals'] as const) expect(check({ ...blank(k), id: 'x', at: 0 }).bad).toEqual([])
  })
  it('أرقام القوالب صحيحة', () => {
    const o = own('throw'), m = check(o).m!, p = { v0: 20, a: 45, h: 0, g: 9.8 }; expect(m.T(p)).toBeCloseTo((2 * 20 * Math.SQRT1_2) / 9.8, 9); expect(right(o.qs[0], String(m.at(p, m.T(p))[0]))).toBe(true); expect(m.at(p, m.T(p))[1]).toBeCloseTo(0, 9)
    const k = motion(m, p, 1); expect(k.v[0]).toBeCloseTo(20 * Math.SQRT1_2, 6); expect(k.v[1]).toBeCloseTo(20 * Math.SQRT1_2 - 9.8, 6); expect(k.a[1]).toBeCloseTo(-9.8, 4)
    const c = check(own('orbit')).m!, q = { r: 2, T0: 6 }; expect(Math.hypot(...motion(c, q, 1.3).v)).toBeCloseTo((4 * Math.PI) / 6, 4); expect(Math.hypot(...motion(c, q, 1.3).a)).toBeCloseTo(2 * (Math.PI / 3) ** 2, 3)
    const d = check(own('drag')).m!; expect(motion(d, { H: 2, vl: 0.5, τ: 0.4 }, 0.4).v[1]).toBeCloseTo(-0.5 * (1 - Math.exp(-1)), 4)
    const s = check(own('spring')).m!; expect(s.T({ X: 0.1, k: 20, m: 0.2 }) / 4).toBeCloseTo(0.628, 3)
    const r = defOf(own('rc'))!, v = { E: 6, R: 10, C: 100 }; expect(r.charts(v, 0)[0].series.reduce((a, z) => a + z.f(700), 0)).toBeCloseTo(6, 9); expect(r.charts(v, 0)[0].series[0].f(1000)).toBeCloseTo(3.793, 3)
  })
  it('المشاركة بالرابط: نفس المحاكاة تعود كما هي', () => {
    for (const x of TEMPLATES) { const o: Own = { ...x.own, id: 'x', at: 5 }, b = unpack('https://x.y/#sim/' + pack(o))!; expect({ ...b, id: 'x', at: 5 }).toEqual(o); expect(pack(o).length).toBeLessThan(4000) }
    for (const d of SIMS) { const o: Own = { ...fromLab(d), id: 'x', at: 0, open: [d.params[0].key], show: [d.layers[0].key] }, b = unpack(pack(o))!; expect(b.open).toEqual([d.params[0].key]); expect(b.show).toEqual([d.layers[0].key]); expect(startOf(b)).toEqual(o.start) }
  })
  it('رابط تالف أو مصنوع لا يمر', () => {
    const code = (v: unknown) => 'c' + Buffer.from(JSON.stringify(v)).toString('base64url')
    for (const x of ['', 'c', 'xx', 'c' + 'A'.repeat(50), pack(own('rc')).slice(0, -9), code({ kind: 'lab', lab: '../x', title: 'a' }), code({ kind: 'move', title: 'a', T: '5', pos: ['alert(1)'] }), code({ kind: 'move', title: '', T: '1', pos: ['t'] }), code([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])]) expect(unpack(x)).toBeNull()
    const o = clean({ kind: 'move', title: 'أ'.repeat(500), T: '1', pos: ['t'], qs: Array(99).fill({ q: 'س', a: 5, v: 'x' }), ps: [{ k: 'a', min: 0, max: 1, def: 0.5 }], tu: '<b>' }, 'z')!; expect(o.title.length).toBe(90); expect(o.qs.length).toBe(12); expect(o.qs[0]).toEqual({ q: 'س', a: '' }); expect(o.tu).toBe('s')
    const l = clean({ kind: 'lab', lab: 'rc', title: 'a', start: { E: 1e9 }, open: ['zz'] }, 'z')!; expect(l.start!.E).toBeLessThan(1000); expect(l.open).toEqual([])
  })
  it('المشاكل تُنسب إلى خانتها', () => {
    const o = own('throw'); expect(check({ ...o, pos: ['v9*t', '', ''] }).bad[0]).toMatchObject({ where: 'pos0' }); expect(check({ ...o, T: '-1' }).bad[0].where).toBe('T'); expect(check({ ...o, pos: ['1/t', '', ''] }).bad[0].msg).toContain('t = 0')
    expect(check({ ...o, ps: [...o.ps, { ...o.ps[0] }] }).bad[0].msg).toContain('مكرر'); expect(check({ ...o, ps: [{ ...o.ps[0], k: 'sin' }, ...o.ps.slice(1)] }).bad.length).toBeGreaterThan(0)
  })
})
