import { describe, expect, it } from 'vitest'
import { UNITS } from '../src/content/units'
import { VIDEOS, VKINDS } from '../src/lib/content'

describe('الفيديوهات', () => {
  it('كل رابط سليم الشكل ولا يتكرر', () => {
    for (const v of VIDEOS) { expect(v.id, v.title).toMatch(/^(PL[\w-]{16,40}|[\w-]{11})$/); expect(VKINDS).toContain(v.kind); expect(v.title.length).toBeGreaterThan(5); expect(v.title).not.toMatch(/[$\\|]/) }
    expect(new Set(VIDEOS.map((v) => v.id)).size).toBe(VIDEOS.length)
  })
  it('كل وحدة فيها شرح وتمارين', () => UNITS.forEach((u) => {
    const xs = VIDEOS.filter((v) => v.unit === u.n)
    expect(xs.length, `الوحدة ${u.n}`).toBeGreaterThanOrEqual(20)
    for (const k of ['شرح الدروس', 'تمارين محلولة'] as const) expect(xs.filter((v) => v.kind === k).length, `${u.n} ${k}`).toBeGreaterThanOrEqual(5)
  }))
})
