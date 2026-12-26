import { describe, expect, it } from 'vitest'
import { CONSTS, DIMS, atomsTex, calc, convert, molar, sci, sig, trim } from '../src/lib/tools'

const near = (a: number, b: number, e = 1e-9) => expect(Math.abs(a - b)).toBeLessThanOrEqual(Math.abs(b) * e + 1e-300)
describe('الآلة الحاسبة', () => {
  it('الأولويات والأسس والضرب الضمني', () => {
    near(calc('2+3*4'), 14); near(calc('-2^2'), -4); near(calc('2^-1'), 0.5); near(calc('2^3^2'), 512); near(calc('(1+2)(3+4)'), 21); near(calc('8/2/2'), 2); near(calc('2(3)'), 6); near(calc('-(3-5)'), 2); near(calc('5--2'), 7)
    near(calc('6,67*10^-11*5,97*10^24/(6,4*10^6)^2'), (6.67e-11 * 5.97e24) / 6.4e6 ** 2); near(calc('6.02e23/2'), 3.01e23); near(calc('6,02×10²³ ÷ 2'), 3.01e23); near(calc('10⁻³'), 1e-3); near(calc('٣٫٥*٢'), 7)
  })
  it('الدوال والزوايا والثوابت', () => {
    near(calc('sin(30)', { deg: true }), 0.5); near(calc('sin(pi/6)'), 0.5); near(calc('sin^2(30)+cos^2(30)', { deg: true }), 1); near(calc('sin^-1(0,5)', { deg: true }), 30); near(calc('ln2/5730'), Math.LN2 / 5730); near(calc('ln 2'), Math.LN2); near(calc('-log(3,2*10^-5)'), 4.494850021680094)
    near(calc('√(2*9,8*5)'), Math.sqrt(98)); near(calc('√2'), Math.SQRT2); near(calc('e^(-1)'), 1 / Math.E); near(calc('100(1-e^-1)'), 100 * (1 - 1 / Math.E)); near(calc('2πsqrt(0,2/10)'), 2 * Math.PI * Math.sqrt(0.02)); near(calc('exp(-2)'), Math.exp(-2))
    near(calc('0,002*NA'), 0.002 * 6.02e23); near(calc('u*c^2'), 1.66e-27 * 9e16); near(calc('mp+mn'), 1.67262e-27 + 1.67493e-27); near(calc('ans*2', { ans: 4 }), 8); near(calc('5qe'), 8e-19)
  })
  it('أخطاء الكتابة برسالة واضحة', () => { for (const [q, m] of [['', 'اكتب'], ['2+', 'ناقصة'], ['(2+3', 'لم يُغلق'], ['2)', 'زائد'], ['ln(-1)', 'مجال'], ['1/0', 'صفر'], ['2+x', 'x'], ['2 # 3', '#']]) expect(() => calc(q)).toThrow(new RegExp(m)) })
  it('الأرقام المعنوية', () => { expect(sig(0.001234, 3)).toBe('0,00123'); expect(sig(9.996, 3)).toBe('10,0'); expect(sig(1234567, 3)).toBe('1,23×10⁶'); expect(sig(-12.345, 4)).toBe('−12,35'); expect(sci(0.00052, 2)).toBe('5,2×10⁻⁴'); expect(sig(0, 3)).toBe('0'); expect(sig(96500, 3)).toBe('96500'); expect(['1,60000×10⁻¹³', '1,00000', '100000', '0,250000', '12,3400'].map(trim)).toEqual(['1,6×10⁻¹³', '1', '100000', '0,25', '12,34']) })
})
describe('الوحدات والكتل المولية', () => {
  const c = (n: string, v: number, a: string, b: string) => { const d = DIMS.find((x) => x.name === n)!, i = (u: string) => d.units.findIndex(([x]) => x === u); expect(i(a)).toBeGreaterThanOrEqual(0); expect(i(b)).toBeGreaterThanOrEqual(0); return convert(d, v, i(a), i(b)) }
  it('تحويلات معروفة', () => {
    near(c('الطاقة', 1, 'MeV', 'J'), 1.6e-13); near(c('الطاقة', 0.002, 'u*c^2', 'MeV'), 1.863); near(c('السرعة', 90, 'km/h', 'm/s'), 25); near(c('الحرارة', 25, '{}^\\circ C', 'K'), 298.15); near(c('الحرارة', 300, 'K', '{}^\\circ C'), 26.85, 1e-6); near(c('التركيز', 0.1, 'mol/L', 'mol/m^3'), 100); near(c('الحجم', 250, 'mL', 'L'), 0.25); near(c('الشحنة', 1000, 'mA*h', 'C'), 3600); near(c('الزاوية', 180, '{}^\\circ', 'rad'), Math.PI); near(c('الناقلية النوعية', 1, 'mS/cm', 'S/m'), 0.1)
    for (const d of DIMS) d.units.forEach((_, i) => d.units.forEach((_, j) => near(convert(d, convert(d, 3.7, i, j), j, i), 3.7, 1e-9)))
  })
  it('الكتلة المولية', () => {
    const M = (s: string) => { const r = molar(s); if (typeof r === 'string') throw new Error(r); return r.M }
    expect([M('H2O'), M('C6H8O6'), M('CH3COOH'), M('CaCO3'), M('Ca(OH)2'), M('CuSO4.5H2O'), M('KMnO4'), M('CH3COO-'), M('SO4^2-'), M('C₂H₅OH'), M('NaHCO3')]).toEqual([18, 176, 60, 100, 74, 249.5, 158, 59, 96, 46, 84])
    for (const s of ['', 'h2o', 'Xx2', 'Ca(OH', 'H2)']) expect(typeof molar(s)).toBe('string')
    const r = molar('CO2'); expect(typeof r !== 'string' && atomsTex(r.atoms)).toBe('12+2\\times16')
  })
  it('القيمة المستعملة في التمارين قريبة من القيمة المرجعية', () => { for (const k of CONSTS) near(k.use, k.exact, 0.003) })
})
