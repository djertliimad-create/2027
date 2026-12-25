import { describe, expect, it } from 'vitest'
import { UNITS } from '../src/content/units'
import { LESSONS } from '../src/lib/content'
import { VIDEOS, VKINDS, plain } from '../src/lib/videos'

describe('الفيديوهات', () => {
  it('كل رابط سليم الشكل ولا يتكرر', () => {
    for (const v of VIDEOS) { expect(v.id, v.title).toMatch(/^(PL[\w-]{11,40}|[\w-]{11})$/); expect(VKINDS).toContain(v.kind); expect(v.title.length).toBeGreaterThan(5); expect(v.title).not.toMatch(/[$\\|]/) }
    for (const v of VIDEOS) { expect(v.by, v.id).toBeTruthy(); expect(v.len, v.id).toMatch(v.list ? /^\d*$/ : /^((\d+:)?\d{1,2}:\d{2})?$/); if (v.lesson) expect(LESSONS.find((l) => l.id === v.lesson)?.unit, `${v.title} ${v.lesson}`).toBe(v.unit) }
    expect(new Set(VIDEOS.map((v) => v.id)).size).toBe(VIDEOS.length)
  })
  it('كل وحدة فيها شرح وتمارين', () => UNITS.forEach((u) => {
    const xs = VIDEOS.filter((v) => v.unit === u.n)
    expect(xs.length, `الوحدة ${u.n}`).toBeGreaterThanOrEqual(40)
    for (const k of ['شرح الدروس', 'تمارين محلولة'] as const) expect(xs.filter((v) => v.kind === k).length, `${u.n} ${k}`).toBeGreaterThanOrEqual(5)
  }))
  it('لا محتوى خارج الفيزياء والكيمياء', () => { const bad = VIDEOS.filter((v) => /رياضيات للسنه|فلسف|بروتين|انزيم|متتالي|احتمالات|الدوال العدد|لوغاريتم|تاريخ وجغراف|قران|مناعه|تكتون/.test(plain(v.title))); expect(bad.map((v) => `${v.id} ${v.title}`)).toEqual([]) })
  it('البحث يتجاهل الهمزات والتشكيل والتاء المربوطة', () => { expect(plain('الأسْترة')).toBe(plain('الاستره')); expect(VIDEOS.filter((v) => plain(v.title).includes(plain('قذيفة'))).length).toBeGreaterThan(50) })
})
