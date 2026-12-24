import { expect, it } from 'vitest'
import { bidi, bidiLine } from '../src/lib/bidi'
import { fmt, nz } from '../src/lib/format'
const show = (s: string) => s.replace(/\u2066/g, '[').replace(/\u2069/g, ']').replace(/\u2067/g, '{')
it('يعزل القيم والصيغ داخل الجملة العربية', () => {
  expect(show(bidi('عند 25 °C ثم عند 35°C.'))).toBe('عند [25 °C] ثم عند [35°C].')
  expect(show(bidi('e⁻ من Zn إلى Cu'))).toBe('[e⁻] من [Zn] إلى [Cu]')
  expect(show(bidi('اضبط c₁ = 0,1 و c₂ = 0,2 mol/L.'))).toBe('اضبط [c₁ = 0,1] و [c₂ = 0,2 mol/L].')
  expect(show(bidi('المقدار (بوحدة mol) ثابت'))).toBe('المقدار (بوحدة [mol]) ثابت')
  expect(show(bidi('Zn (−) أكسدة'))).toBe('[Zn (−)] أكسدة')
})
it('لا يغيّر النص اللاتيني الخالص', () => expect(bidi('x = 3,2 cm')).toBe('x = 3,2 cm'))
it('يوجه تسميات المنحنى من اليمين', () => expect(show(bidiLine('37% عند τ'))).toBe('{[37%] عند [τ]]'))
it('يحذف بقايا الحساب العشري دون مس القيم الصغيرة الحقيقية', () => { expect(fmt(nz(-9.8e-17, 1))).toBe('0'); expect(fmt(4.9e-18)).toBe('4,90×10⁻¹⁸') })
