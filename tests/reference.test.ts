import { describe, expect, it } from 'vitest'
import { UNITS } from '../src/content/units'
import { EXERCISES, FORMULAS, LESSONS, TERMS, core, forStream, type Block } from '../src/lib/content'
import { PHYS, PLANETS, NUCLIDES } from '../src/physics'
import { SIMS } from '../src/sims/defs'

/** يطابق التطبيق مع «ملخصات العلوم الفيزيائية» (بن فيلال كمال، 2022–2023): الترتيب والمحاور والأرقام المحلولة. */
const near = (a: number, b: number, rel = 0.01) => expect(Math.abs(a - b), `${a} ≈ ${b}`).toBeLessThanOrEqual(Math.abs(b) * rel)
const text = (bs: Block[]): string => bs.map((b) => ('items' in b ? b.items.join('\n') : 'head' in b ? [b.head, ...b.rows].flat().join('\n') : b.t === 'demo' ? b.s + '\n' + text(b.blocks) : b.s)).join('\n')
const unitText = (n: number) => core(LESSONS).filter((l) => l.unit === n).map((l) => l.title + '\n' + text(l.blocks)).join('\n')

describe('مطابقة الملخص', () => {
  it('ترتيب الوحدات الست كما في الملخص، والمهتزة وحدها إضافية', () => {
    expect(UNITS.map((u) => u.short)).toEqual(['المتابعة الزمنية', 'الجملة الميكانيكية', 'الظواهر الكهربائية', 'التوازن الكيميائي', 'التحولات النووية', 'مراقبة التطور', 'التطورات المهتزة'])
    expect(UNITS.filter((u) => u.extra).map((u) => u.n)).toEqual([7])
    expect([...new Set(LESSONS.map((l) => l.unit))]).toEqual([1, 2, 3, 4, 5, 6, 7])
  })
  const TOPICS: Record<number, string[]> = {
    1: ['أسمر', 'بنفسجي', 'جدول تقدم تفاعل المعايرة', '22,4', '8,314', 'درجة النقاوة', 'معامل التمديد', 'ثابت الخلية', '7\\,t_{1/2}', 'السقي الفيزيائي', 'الحركة البراونية', 'الاصطدام الفعال', 'خط العيار', '10,81', '249,7'],
    2: ['مبدأ العطالة', 'قانون المدارات', 'قانون المساحات', '23\\,\\mathrm h\\ 56', '6,67\\times10^{-11}', '6,38\\times10^6', 'التحليل البعدي', 'السرعة الحدية', 'المستقلة عن الزمن', 'الذروة', 'المدى', 'انحفاظ الطاقة', 'المستوي الأفقي', 'شبه منحرف'],
    3: ['على التفرع', 'التفسير المجهري', 'التحليل البعدي', 'راسم الاهتزاز', '\\ln2', 'الصمام الثنائي', 'صرفة', '0,40', '0,14', '(E-r\\,I_0)'],
    4: ['برونشتد', 'K_e', 'مخطط الصفة الغالبة', 'الهيليانتين', 'أحمر المثيل', 'نصف التكافؤ', 'طريقة المماسات', 'طريقة المشتقة', 'طريقة الناقلية', 'محلولين موقيين', '10^{pH-14}'],
    5: ['القوة النووية القوية', 'جيجر', 'سيغري', 'العائلة المشعة', 'N_d', 'منحنى أستون', 'الحصيلة الطاقوية', 'التفاعل المتسلسل', 'مردود المفاعل', 'مقارنة بين الانشطار والاندماج'],
    6: ['14n+32', '14n+18', 'متماكب', 'ملاعب', 'دين ستارك', 'الحجر الهش', 'كلور الأسيل', 'التصبن', 'الجسر الملحي', 'E^+-E^-', 'الفاراداي', '1,10'],
  }
  for (const [n, ks] of Object.entries(TOPICS)) it(`الوحدة ${n}: كل المحاور موجودة`, () => { const t = unitText(+n); expect(ks.filter((k) => !t.includes(k))).toEqual([]) })
  it('الرموز موحدة: OH⁻ و AH، ولا بقايا من الرموز القديمة', () => {
    const all = [...LESSONS.map((l) => text(l.blocks) + JSON.stringify(l.quiz)), ...EXERCISES.map((e) => text(e.intro) + e.steps.map((s) => s.q + text(s.a)).join()), ...FORMULAS.map((f) => f.tex + f.note)].join('\n')
    for (const old of ['HO^-', '\\mathrm{HA}', '\\|', 'R_N', '(Oy)', 'المتغلبة']) expect(all.includes(old), old).toBe(false)
  })
  it('كل درس أو تمرين يستعمل مخبرا من وحدته', () => [...LESSONS, ...EXERCISES].forEach((x) => x.sim && expect(SIMS.find((s) => s.id === x.sim)!.unit, x.id).toBe(x.unit)))
  it('الإضافات لا تدخل في التقدم ولا في الموضوع التجريبي', () => {
    expect(LESSONS.filter((l) => l.extra).map((l) => l.id).sort()).toEqual(['bohr', 'electrolysis', ...LESSONS.filter((l) => l.unit === 7).map((l) => l.id)].sort())
    expect(core(LESSONS).length).toBe(30)
    for (const s of ['SE', 'M', 'TM'] as const) {
      expect(core(forStream(LESSONS, s)).length).toBe(30)
      const ex = core(forStream(EXERCISES, s)); expect(ex.length).toBeGreaterThanOrEqual(10)
      expect(new Set(ex.map((e) => e.unit)).size).toBe(6)
    }
  })
  it('معرفات القوانين المحفوظة عند المستعمل ما زالت لنفس القوانين', () => {
    const name = (id: string) => FORMULAS.find((f) => f.id === id)?.name ?? ''
    for (const [u, n] of [[1, 5], [2, 7], [3, 8], [4, 6], [5, 10], [6, 4], [7, 5]]) for (let i = 0; i < n; i++) expect(name(`${u}-${i}`), `${u}-${i}`).not.toBe('')
    expect(name('2-0')).toContain('التناقص'); expect(name('5-0')).toContain('نيوتن'); expect(name('1-0')).toContain('الحجمية'); expect(name('6-3')).toContain('الأسترة')
    expect(UNITS.map((u) => u.quiz)).toEqual([1, 5, 3, 4, 2, 6, 7])
    expect(new Set(TERMS.map((t) => t.ar)).size).toBe(TERMS.length)
  })
})
describe('الأرقام المحلولة في الدروس والتمارين', () => {
  const u = 931.5, NA = 6.02e23, MeV = 1.6e-13
  it('الثوابت كما في الملخص', () => {
    expect([PHYS.G, PHYS.F, PLANETS[0].M, PLANETS[0].R]).toEqual([6.67e-11, 96500, 5.97e24, 6.38e6])
  })
  it('المحاليل', () => {
    near((0.02 * 100) / 0.5, 4); near(0.01 * 0.1 * 249.7, 0.25); near((10 * 34 * 1.16) / 36.5, 10.81); near((0.2 * 100) / 10.81, 1.85); near((10 * 28 * 0.9) / 17, 14.8); near((0.1 * 250) / 14.8, 1.7)
  })
  it('الانشطار والاندماج', () => {
    const E = (234.9935 + 1.0087 - (139.8799 + 92.9115 + 3 * 1.0087)) * u; near(E, 172); near(E * MeV, 2.75e-11)
    near((2.01355 + 3.0155 - (4.00151 + 1.00866)) * u, 17.6)
    near((NA / 235) * E * MeV, 7.05e10)
    const m = (s: string, A: number) => { const x = NUCLIDES.find((n) => n.sym === s && n.A === A)!; return x.atomic - x.Z * PHYS.me }
    near(m('U', 235), 234.9935, 1e-6); near(m('Ba', 140), 139.8799, 1e-6); near(m('Kr', 93), 92.9115, 1e-6)
    const N = (9e8 * 86400) / 0.33 / (E * MeV); near(N, 8.6e24, 0.02); near((N * 235) / NA, 3.3e3, 0.02)
  })
  it('القمر الاصطناعي على 700 km', () => {
    const r = 7.08e6, mu = 6.67e-11 * 5.97e24, v = Math.sqrt(mu / r), T = (2 * Math.PI * r) / v
    near(v, 7.5e3); near(T, 5.93e3); near(86400 / T, 14.6); near(Math.cbrt((mu * 86160 ** 2) / (4 * Math.PI ** 2)) - 6.38e6, 3.58e7)
  })
  it('الصندوق المجرور', () => {
    const a = (40 * Math.cos(Math.PI / 6) - 20) / 10, v = Math.sqrt(2 * a * 3); near(a, 1.46); near(v, 2.96); near(v ** 2 / 4, 2.2); near(98 - 40 * 0.5, 78)
  })
  it('النشادر', () => {
    const oh = 10 ** (11.1 - 14), tau = oh / 0.1, K = (tau ** 2 * 0.1) / (1 - tau); near(tau, 1.26e-2); near(K, 1.6e-5); near(-Math.log10(1e-14 / K), 9.2)
  })
  it('عمود دانيال', () => near(0.342 + 0.762, 1.1))
  it('طاقة RC و RL', () => { near((1 - Math.exp(-1)) ** 2, 0.4); near(Math.exp(-2), 0.14, 0.04) })
})
