import { describe, expect, it } from 'vitest'
import { unit } from '../src/content/units'
import { EXERCISES } from '../src/lib/content'
import { PAGES, refTitle } from '../src/lib/file'
import { LAB, grade } from '../src/lib/maker'
import { EXPERIMENT, PAPERS, bacOf, idsOf, nameOf, official, placeIn, shares, worth } from '../src/lib/papers'
import { search } from '../src/lib/search'
import { sheetOf } from '../src/pages/Bac'

const EX = new Map(EXERCISES.map((e) => [e.id, e])), all = PAPERS.flatMap((p) => idsOf(p).flat())
describe('البكالوريات السابقة', () => {
  it('كل الدورات من 2008 إلى 2026 للشعبتين، ومعها الدورات الثانية', () => {
    for (let y = 2008; y <= 2026; y++) for (const s of ['se', 'm']) expect(bacOf(`${y}-${s}`), `${y}-${s}`).toBeDefined()
    expect(PAPERS.filter((p) => p.n === 2).map((p) => p.key).sort()).toEqual(['2016-se-2', '2017-m-2', '2017-se-2']); expect(PAPERS).toHaveLength(41); expect(new Set(PAPERS.map((p) => p.key)).size).toBe(41)
  })
  it('في كل دورة موضوعان، وكل موضوع 20 نقطة', () => {
    for (const p of PAPERS) { expect(p.subj, p.key).toHaveLength(2); for (const s of p.subj) { expect(s.reduce((a, x) => a + x.pts, 0), p.key).toBeCloseTo(20, 9); expect(s.length).toBeGreaterThanOrEqual(3); expect(s.length).toBeLessThanOrEqual(7) } }
  })
  it('كل تمرين رسمي محلول في التطبيق مرة واحدة، وكل تمرين بكالوريا ينتمي إلى دورته', () => {
    expect(all.filter((id) => !EX.has(id))).toEqual([]); expect(new Set(all).size).toBe(all.length)
    expect(EXERCISES.filter((e) => /^bac\d\d-/.test(e.id) && !placeIn(e.id)).map((e) => e.id)).toEqual([])
    for (const p of PAPERS) for (const id of idsOf(p).flat()) { const e = EX.get(id)!; expect(e.source, id).toContain(`بكالوريا ${p.y}`); if (p.st === 'SE') expect(e.source, id).toContain('علوم تجريبية') }
  })
  it('لا تمرين مختصرا عن موضوعه، ومجموع كل موضوع 20 نقطة رسمية', () => {
    const short = PAPERS.flatMap((p) => p.subj.flatMap((s) => s.filter((x) => x.pts - x.at.reduce((a, id) => a + EX.get(id)!.pts, 0) > 1.01).map((x) => `${x.at.join('+')} ${x.pts}`)))
    expect(short).toEqual([]); for (const p of PAPERS) for (const s of idsOf(p)) expect(s.reduce((a, id) => a + worth(id), 0)).toBeCloseTo(20, 9)
  })
  it('نصيب الوحدات مجموعه 20 نقطة في كل شعبة', () => {
    for (const st of ['SE', 'TM'] as const) for (const from of [0, 2018]) { const sh = shares(st, (id) => EX.get(id)?.unit, from); expect(sh.rows.reduce((a, r) => a + r.pts, 0)).toBeCloseTo(20, 9); for (const r of sh.rows) expect(r.times).toBeLessThanOrEqual(sh.of) }
    expect(shares('SE', (id) => EX.get(id)?.unit).of).toBe(42); expect(shares('TM', (id) => EX.get(id)?.unit).of).toBe(40)
  })
  it('روابط الموضوع والتصحيح', () => {
    expect(official(bacOf('2026-se')!)).toEqual(['https://eddirasa.com/bac-se-physique-2026/', 'https://eddirasa.com/correction-bac-se-physique-2026/'])
    expect(official(bacOf('2017-m-2')!)[1]).toBe('https://eddirasa.com/correction-bac-math-physique-2017-2/'); expect(official(bacOf('2010-se')!)[0]).toBe('https://eddirasa.com/eddirasa-com-bac-sci-physique-2010/'); expect(official(bacOf('2008-m')!)[1]).toBe('https://eddirasa.com/eddirasa-correction-bac-math-physique-2008/')
    expect(new Set(PAPERS.flatMap(official)).size).toBe(82)
  })
  it('الموضوع في أداة الأستاذ: 20 نقطة، ولكل تمرين نقاطه الرسمية', () => {
    for (const p of PAPERS) { const sheet = sheetOf(p, p.st); sheet.subj.forEach((items, k) => { const gs = grade(items, undefined); expect(gs.reduce((a, g) => a + g.pts, 0), p.key).toBeCloseTo(20, 9); gs.forEach((g) => { if (p.subj[k].find((x) => x.at.includes(g.e.id))!.at.length === 1) expect(g.pts, g.e.id).toBeCloseTo(worth(g.e.id), 9); expect(Math.min(...g.steps)).toBeGreaterThanOrEqual(0.25) }) }) }
    for (const id of EXPERIMENT) expect(LAB.has(id)).toBe(true)
  })
  it('لكل دورة صفحة لها عنوان، ويجدها البحث', () => {
    for (const p of PAPERS) expect(refTitle(`bac/${p.key}`)).toContain(nameOf(p)); expect(PAGES.some(([k]) => k === 'bac')).toBe(true)
    for (const [q, ref] of [['بكالوريا 2019', 'bac/2019-se'], ['موضوع باك 2023 علوم تجريبية', 'bac/2023-se'], ['البكالوريات السابقة', 'bac'], ['مواضيع البكالوريا السابقة', 'bac']]) expect(search(q, { stream: 'SE' }).hits.slice(0, 3).map((h) => h.d.ref), q).toContain(ref)
    for (const p of PAPERS) for (const s of idsOf(p)) expect(new Set(s.map((id) => unit(EX.get(id)!.unit).kind)).size, p.key).toBe(2)
  })
})
