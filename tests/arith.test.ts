import { describe, expect, it } from 'vitest'
import { equalities, recheck } from '../src/lib/evaltex'

/** يعيد حساب كل مساواة عددية مكتوبة في المحتوى */
const RAW = import.meta.glob('../src/content/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
Object.assign(RAW, import.meta.glob('../src/content/bac/*.md', { query: '?raw', import: 'default', eager: true }))
Object.assign(RAW, import.meta.glob('../src/content/teach/*.md', { query: '?raw', import: 'default', eager: true }))
const bad: string[] = []; let checked = 0
for (const [file, raw] of Object.entries(RAW)) { const r = recheck(raw); checked += r.n; bad.push(...r.bad.map((b) => `${file.split('/').pop()}:${raw.slice(0, b.at).split('\n').length} ${b.tex}  →  ${b.got} ≠ ${b.said}`)) }
describe('إعادة حساب المساويات العددية', () => {
  it('عدد المساويات المفحوصة كبير', () => expect(checked).toBeGreaterThan(500))
  it('لا مساواة خاطئة ولا تحويل وحدة غير معلن', () => expect(bad).toEqual([]))
  it('يكشف الخطأ ويقبل التقريب والتحويل', () => {
    const ok = ['v=\\dfrac{0,30}{0,50}=0,60\\,\\mathrm{m/s}', '3{,}2\\times10^{-3}=0{,}0032', '12\\,000=1,2\\times10^4', '\\dfrac{\\ln 2}{5730}=1,21\\times10^{-4}', 't=7200\\,\\mathrm{s}=2\\,\\mathrm{h}', '20\\,\\mathrm{mL}=0,020\\,\\mathrm{L}', '1/3 \\approx 0,33', '\\sin(30^\\circ)=0,5', '10\\times 0,5\\times(1-0,63)=1,85']
    for (const t of ok) expect([t, equalities(t).bad]).toEqual([t, []])
    for (const t of ['2\\times3=7', '\\dfrac{10}{4}=2,8\\,\\mathrm{A}', '0,5\\times10^{-2}=5\\times10^{-2}', 'x=\\sqrt{16}=5']) expect([t, equalities(t).bad.length]).toEqual([t, 1])
    expect(equalities('U=R\\,I').n).toBe(0); expect(equalities('E=mc^2').bad).toEqual([]); expect(equalities('2\\,\\mathrm{H_2}+\\mathrm{O_2}=2\\,\\mathrm{H_2O}').bad).toEqual([])
  })
})
