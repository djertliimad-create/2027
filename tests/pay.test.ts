import { describe, expect, it } from 'vitest'
import { PAY, badPay, cleanRef, dzd, selling, spaced, tidyPay, ways } from '../src/lib/pay'

describe('إعدادات الدفع', () => {
  it('لا سعر ولا حساب قبل أن يكتبهما صاحب التطبيق', () => { expect(PAY.plans.every((p) => p.price === 0)).toBe(true); expect(ways(PAY)).toEqual([]); expect(selling(PAY)).toBe(false); expect(tidyPay(null)).toEqual(PAY); expect(tidyPay('x')).toEqual(PAY); expect(tidyPay({ plans: [null, 3, { t: '' }] }).plans).toEqual(PAY.plans) })
  it('ينظف ما كُتب ويقبل الأرقام العربية والفراغات', () => {
    const p = tidyPay({ plans: [{ t: ' شهر ', days: '30', price: '1 200' }, { t: 'سنة', days: 9999, price: -5 }], name: 'اسم', rip: '007 99999 ٠٠١٢٣٤٥٦٧٨ 90', ccp: '12345678 clé 90', contact: 'https://t.me/x', note: 'سطر\nثان', admin: 1 })
    expect(p).toEqual({ plans: [{ t: 'شهر', days: 30, price: 1200 }, { t: 'سنة', days: 400, price: 0 }], name: 'اسم', rip: '00799999001234567890', ccp: '12345678 clé 90', contact: 'https://t.me/x', note: 'سطر\nثان' })
    expect(badPay(p)).toBeNull(); expect(selling(p)).toBe(true); expect(ways(p)).toEqual(['rip', 'ccp']); expect(spaced(p.rip)).toBe('007 99999 0012345678 90')
  })
  it('يرفض حسابا ناقصا ورابطا خطرا', () => {
    expect(badPay(tidyPay({ rip: '0079999900123' }))).toBe('rip'); expect(badPay(tidyPay({ ccp: '12' }))).toBe('ccp')
    for (const contact of ['javascript:alert(1)', 'http://a.dz', 'data:text/html,x', 'https://a.dz/"x']) expect(badPay(tidyPay({ contact })), contact).toBe('contact'); expect(badPay(tidyPay({ contact: '0555 12 34 56' }))).toBeNull()
  })
  it('رقم العملية يُكتب بشكل واحد', () => { expect(cleanRef(' ab-12 34٥ ')).toBe('AB12345'); for (const x of ['', '12', 'abcdef', null, 'رقم']) expect(cleanRef(x)).toBeNull() })
  it('المبلغ بالدينار', () => { expect(dzd(1200)).toBe('1\u202f200 دج'); expect(dzd(900)).toBe('900 دج') })
})
