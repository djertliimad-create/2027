import { describe, expect, it } from 'vitest'
import * as light from '../src/lib/catalog'
import * as full from '../src/lib/content'
import { FIGS } from '../src/figures'
import { loadEx, loadParts, loadUnit } from '../src/lib/load'

describe('الفهرس الخفيف', () => {
  it('عناوين الدروس هي نفسها', () => expect(light.LESSONS).toEqual(full.LESSONS.map(({ blocks: _, quiz: __, ...l }) => l)))
  it('عناوين التمارين ونقاطها وعدد أسئلتها هي نفسها وبالترتيب نفسه', () => expect(light.EXERCISES.map(({ f: _, ...e }) => e)).toEqual(full.EXERCISES.map(({ intro: _, steps, ...e }) => ({ ...e, n: steps.length }))))
  it('القوانين هي نفسها', () => expect(light.FORMULAS).toEqual(full.FORMULAS.map(({ id, unit, extra }) => ({ id, unit, extra }))))
  it('كل عنوان يوجد في الفهرس', () => { for (const [r, t] of [['ex-' + full.EXERCISES[9].id, full.EXERCISES[9].title], ['lesson-' + full.LESSONS[3].id, full.LESSONS[3].title]]) expect(light.titleOf(r)).toBe(t); expect(light.titleOf('unit-3/ideas')).toContain('أهم الأفكار'); expect(light.titleOf('ex-none')).toBeNull(); expect(light.titleOf('coach')).toBeNull() })
})
describe('التحميل عند الفتح', () => {
  it('يعطي التمرين نفسه من ملفه', async () => { const ids = [full.EXERCISES[0], full.EXERCISES.at(-1)!, full.EXERCISES[300]].map((e) => e.id); expect(await loadEx(ids)).toEqual(ids.map((id) => full.EXERCISES.find((e) => e.id === id))); expect(await loadEx(['none'])).toEqual([]); expect(loadEx(ids)).toBe(loadEx([...ids])) })
  it('يعطي دروس الوحدة وأقسامها', async () => { for (const n of [1, 7]) { const u = await loadUnit(n); expect(u.lessons).toEqual(full.LESSONS.filter((l) => l.unit === n)); expect(u.part).toBe(full.PART[n]) } expect(Object.keys(await loadParts())).toHaveLength(7) })
  it('كل رسم في ملفه: الجدول الكامل يجمعها', () => expect(Object.keys(FIGS).length).toBeGreaterThan(400))
})
