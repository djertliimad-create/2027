/// <reference types="node" />
import { describe, expect, it } from 'vitest'
import { PACKS } from '../src/lib/vault'
import { parseExercises, parseParts, type Block } from '../src/lib/blocks'
import { taughtIn } from '../src/lib/ideas'
import { asks, targets } from '../src/lib/result'
import { itemOf, mend, openEx, openParts, openTeach, type Patch } from '../src/lib/strip'
import { marks, nameOf, opened, packs } from '../scripts/vault'

const PS = packs(), of = (d: string) => Object.entries(PS).filter(([k]) => k.startsWith(d)), EX = of('x/').flatMap(([, raw]) => parseExercises(raw)), N = [1, 2, 3, 4, 5, 6, 7]
/** كل أسطر الحلول الطويلة: لا يجوز أن يظهر واحد منها في الملفات العامة */
const lines = (bs: Block[]): string[] => bs.flatMap((b) => JSON.stringify(b).match(/"(?:[^"\\]|\\.){24,}"/g) ?? []).map((x) => JSON.parse(x) as string)

describe('ما يُنشر من النصوص', () => {
  it('كل ملفات التمارين والأقسام وشرح الأستاذ في الخزنة، والدروس خارجها', () => {
    expect(of('x/').length).toBe(27); expect(of('p/').length).toBe(7); expect(of('t/').length).toBe(8)
    for (const f of ['l1.md', 'formulas.md', 'quiz.md', 'bac/papers.md', 'videos.md', 'prep.md']) expect(nameOf(f), f).toBeNull()
    expect(PACKS).toEqual({}); expect(Object.keys(marks(PS))).toEqual(Object.keys(PS)); expect(new Set(Object.values(marks(PS))).size).toBe(Object.keys(PS).length)
  })
  it('التمارين: نفس العناوين والمعطيات والأسئلة والنقاط، دون أي حل', () => {
    const open = of('x/').map(([k, raw]) => opened(k, raw)), all = open.join('\n'), xs = open.flatMap((t) => parseExercises(t))
    expect(xs.map((x) => x.id)).toEqual(EX.map((x) => x.id))
    xs.forEach((x, i) => { const y = EX[i]; expect({ ...x, steps: x.steps.map(({ pts, q }) => ({ pts, q })) }, x.id).toEqual({ ...y, steps: y.steps.map(({ pts, q }) => ({ pts, q })) }); x.steps.forEach((s) => expect(s.a, x.id).toEqual([])) })
    // ما هو في الأسئلة والمعطيات نفسها ليس تسريبا
    const pub = [...lines(EX.flatMap((e) => e.intro)), ...EX.flatMap((e) => [e.title, ...e.steps.map((s) => s.q)])].join('\n')
    EX.forEach((e) => e.steps.forEach((s) => lines(s.a).forEach((l) => { if (!pub.includes(l)) expect(all.includes(l), `${e.id}: ${l}`).toBe(false) })))
  })
  it('السؤال العددي يبقى له رمز جوابه ووحدته، دون القيمة', () => {
    const xs = of('x/').flatMap(([, raw]) => parseExercises(openEx(raw))); let n = 0
    xs.forEach((x, i) => x.steps.forEach((s, j) => { const ts = targets(EX[i], j), a = asks(x, j); expect(a.map(({ v: _, ...t }) => t), x.id).toEqual(ts.map(({ v: _, ...t }) => t)); a.forEach((t) => expect(t.v).toBeNaN()); expect(JSON.stringify(s.ask ?? []), x.id).not.toContain('"v":'); n += ts.length }))
    expect(n).toBeGreaterThan(300)
  })
  it('الأفكار والتطبيقات: العناوين والأقفال نفسها، دون شرح ولا حل', () => {
    for (const n of N) {
      const raw = PS[`p/${n}`], full = parseParts(raw), text = openParts(raw), cut = parseParts(text), a = taughtIn(n, full.ideas), b = taughtIn(n, cut.ideas)
      expect(cut.summary).toEqual(full.summary); expect(cut.data).toEqual(full.data)
      expect(b.all.map((x) => [x.k, x.t, x.refs])).toEqual(a.all.map((x) => [x.k, x.t, x.refs])); expect(b.proofs.map((x) => x.k)).toEqual(a.proofs.map((x) => x.k))
      const title = a.all.map((x) => x.t).join('\n'), seen = [...lines(full.summary), ...lines(full.data), title].join('\n')
      a.all.flatMap((x) => lines(x.bs)).forEach((l) => { if (!seen.includes(l)) expect(text.includes(JSON.stringify(l).slice(1, -1)), `${n}: ${l}`).toBe(false) })
      full.apps.forEach((x, i) => { const y = cut.apps[i]; if (x.t !== 'app') expect(y).toEqual(x); else expect(y).toEqual({ ...x, sol: [] }) })
    }
  })
  it('شرح الأستاذ: المعرّفات فقط', () => { for (const [, raw] of of('t/')) openTeach(raw).trim().split('\n').forEach((l) => expect(l).toMatch(/^@[tid] [\w.-]+$/)) })
})
describe('ما يرسله الخادم بعد فتح القفل', () => {
  it('النص الكامل يعيد الأقسام كما كانت، في الكتل نفسها', () => {
    for (const n of N) { const full = parseParts(PS[`p/${n}`]), cut = parseParts(openParts(PS[`p/${n}`])), keep = [...cut.ideas]; mend(cut.ideas, full.ideas.map((b, i): Patch => [i, b])); mend(cut.apps, full.apps.map((b, i): Patch => [i, b])); expect(cut).toEqual(full); cut.ideas.forEach((b, i) => expect(b).toBe(keep[i])) }
  })
  it('كل قفل له شيء واحد في الخادم، ويفتح ما وراءه وحده', () => {
    for (const n of N) {
      const full = parseParts(PS[`p/${n}`]), raw = openParts(PS[`p/${n}`])
      for (const x of taughtIn(n, full.ideas).all) { const it = itemOf(PS, x.k)!, cut = parseParts(raw), shut = taughtIn(n, parseParts(raw).ideas).all; expect(it?.ideas?.length, x.k).toBeGreaterThan(0); mend(cut.ideas, it.ideas!); const now = taughtIn(n, cut.ideas).all; now.forEach((y, i) => expect(y.bs, `${x.k} ${y.k}`).toEqual(y.k === x.k ? x.bs : shut[i].bs)) }
      full.apps.forEach((b, i) => { const it = itemOf(PS, `app-${n}-${i}`); expect(it, `app-${n}-${i}`).toEqual(b.t === 'app' ? { apps: [[i, b]] } : null) })
    }
  })
  it('التمرين مع حله وشرح الأستاذ له', () => {
    for (const e of EX) { const it = itemOf(PS, `ex-${e.id}`)!, xs = parseExercises(it.x!); expect(xs.length, e.id).toBe(1); expect(xs[0], e.id).toEqual(e); if (it.t) expect(it.t.split('\n')[0], e.id).toBe(`@t ${e.id}`) }
    expect(EX.filter((e) => itemOf(PS, `ex-${e.id}`)!.t).length).toBe(of('t/').reduce((a, [, raw]) => a + (raw.match(/^@t /gm)?.length ?? 0), 0))
  })
  it('كل شروح الأفكار والبراهين تصل مع فكرتها', () => { const got = N.flatMap((n) => taughtIn(n, parseParts(PS[`p/${n}`]).ideas).all).filter((x) => itemOf(PS, x.k)!.t).length; expect(got).toBe(of('t/').reduce((a, [, raw]) => a + (raw.match(/^@[id] /gm)?.length ?? 0), 0)) })
  it('لا شيء وراء قفل غير موجود', () => { for (const k of ['', 'x', 'ex-', 'ex-none', 'ex-bac23', 'ex-.*', 'idea-9-0-0', 'idea-1-999-0', 'app-1-999', 'app-1-0-1', 'idea-1-1-0/../x', 'toString', 'p/1', 'app-1-live-x']) expect(itemOf(PS, k), k).toBeNull() })
})
