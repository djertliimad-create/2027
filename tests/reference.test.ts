import { describe, expect, it } from 'vitest'
import { UNITS } from '../src/content/units'
import { EXERCISES, FORMULAS, LESSONS, PART, TERMS, core, forStream, strings, type Block } from '../src/lib/content'
import { PHYS, PLANETS, NUCLIDES } from '../src/physics'
import { SIMS } from '../src/sims/defs'

/** يطابق التطبيق مع «ملخصات العلوم الفيزيائية» (بن فيلال كمال، 2022–2023): الترتيب والمحاور والأرقام المحلولة. */
const near = (a: number, b: number, rel = 0.01) => expect(Math.abs(a - b), `${a} ≈ ${b}`).toBeLessThanOrEqual(Math.abs(b) * rel)
const text = (bs: Block[]): string => strings(bs).map((x) => x.s).join('\n')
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
    4: ['برونشتد', 'K_e', 'مخطط الصفة الغالبة', 'الهيليانتين', 'أحمر المثيل', 'نصف التكافؤ', 'طريقة المماسات', 'طريقة المشتقة', 'طريقة الناقلية', 'محلولين موقيين', '10^{pH-14}', 'توازن', 'معامل التمديد', '10^{\\,pK_{a2}-pK_{a1}}', '\\sqrt K', 'المحد'],
    5: ['القوة النووية القوية', 'جيجر', 'سيغري', 'العائلة المشعة', 'N_d', 'منحنى أستون', 'الحصيلة الطاقوية', 'التفاعل المتسلسل', 'مردود المفاعل', 'مقارنة بين الانشطار والاندماج', 'الأرغون', 'المهدئ', 'قضبان التحكم', 'التحليل البعدي', 'تلقائي أم مفتعل', 'كتلة الذرة', '40\\,000', 'dN_d', 'شطورة', 'الليثيوم', '-\\ln N'],
    6: ['14n+32', '14n+18', 'متماكب', 'ملاعب', 'دين ستارك', 'الحجر الهش', 'كلور الأسيل', 'التصبن', 'الجسر الملحي', 'E^+-E^-', 'الفاراداي', '1,10'],
  }
  for (const [n, ks] of Object.entries(TOPICS)) it(`الوحدة ${n}: كل المحاور موجودة`, () => { const t = unitText(+n); expect(ks.filter((k) => !t.includes(k))).toEqual([]) })
  it('الرموز موحدة: OH⁻ و AH، ولا بقايا من الرموز القديمة', () => {
    const all = [...Object.values(PART).flatMap((p) => Object.values(p).map(text)), ...LESSONS.map((l) => text(l.blocks) + JSON.stringify(l.quiz)), ...EXERCISES.map((e) => text(e.intro) + e.steps.map((s) => s.q + text(s.a)).join()), ...FORMULAS.map((f) => f.tex + f.note)].join('\n')
    for (const old of ['HO^-', '\\mathrm{HA}', '\\|', 'R_N', 'المتغلبة']) expect(all.includes(old), old).toBe(false)
    // تمارين البكالوريا تحتفظ بتسمية المحاور كما وردت في الموضوع
    for (const l of LESSONS) expect(text(l.blocks).includes('(Oy)'), l.id).toBe(false)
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
  /** كل رقم في «التطبيقات» محسوب من جديد هنا */
  it('تطبيقات الوحدة 1', () => {
    near(3e-3 / 0.2, 1.5e-2); near(1e-2 / 0.06, 0.167); near((2e-2 * 15e-3) / 2, 1.5e-4); near(0.075 / 0.2, 0.375)
    for (const [t, x] of [[5, 0.88], [10, 1.5], [20, 2.25], [30, 2.63], [40, 2.81], [60, 2.95]]) near(3 * (1 - 2 ** (-t / 10)), x)
    const s0 = 42.6e-3 * 20, sf = 7.6e-3 * 20 + 10.6e-3 * 10; near(s0, 0.852); near(sf, 0.258); near((0.555 - s0) / (sf - s0), 0.5)
    near(1.013e5 + (1e-2 * 8.314 * 298) / 1e-3, 1.261e5); near((0.124e5 * 1e-3) / (8.314 * 298), 5e-3)
    near((10 * 98 * 1.84) / 98, 18.4); near((0.1 * 500) / 18.4, 2.7, 0.02); near(1e-2 * 0.25 * 158, 0.395)
  })
  it('تطبيقات الوحدة 2', () => {
    const mu = 6.67e-11 * 5.97e24, r = 6.78e6, v = Math.sqrt(mu / r), T = (2 * Math.PI * r) / v; near(v, 7.66e3); near(T, 5.56e3); near(T / 60, 93); near(v ** 2 / r, 8.7); near(8.66 / 9.8, 0.88)
    near((4 * Math.PI ** 2 * 4.22e8 ** 3) / (6.67e-11 * (1.77 * 86400) ** 2), 1.9e27)
    expect(5 * 1 + 15 * 1).toBe(20); near((2e-3 * 9.8) / 100, 1.96e-4); near(9.8 * 0.75, 7.35)
    near(10 / (2 * 400 * 0.75), 0.0167); near(-0.016667 * 81 + 0.57735 * 9, 3.85); near((400 * Math.sin(Math.PI / 3)) / 10, 34.6)
    near(Math.hypot(50, 40), 64); near((Math.atan(0.8) * 180) / Math.PI, 38.7)
    const d = 36 / 14, v2 = Math.sqrt(6 * d); near(d, 2.57); near(v2, 3.9); near(36 - v2 ** 2, 20.6); near(4 * 2 * d, 20.6)
  })
  it('تطبيقات الوحدة 3', () => {
    near((20e-6 * 10) / 4, 5e-5); near(0.5 * 5e-5 * 16, 4e-4); near(600 / 50, 12); near(0.5 * 50e-6 * 100, 2.5e-3)
    near(0.1 / 2000, 5e-5); near(40e-3 / 20e3, 2e-6); near(20 * Math.LN2, 13.9); near(0.5 * 150e-6 * 300 ** 2, 6.75); near(6.75 / (50 * 150e-6), 900)
    near(0.2 * (1 - Math.exp(-1)), 0.126); near(1e-2 * 60, 0.6); near(0.5 * 0.6 * 0.04, 1.2e-2); near(10 * Math.LN2, 6.9)
  })
  it('تطبيقات الوحدة 4', () => {
    near(-Math.log10(2e-3), 2.7); const h = 10 ** -2.9; near(h * 0.1, 1.26e-4); near(h ** 2 / (1e-2 - h), 1.8e-4); near(-Math.log10(h ** 2 / (1e-2 - h)), 3.74)
    const c = 1.53e-2 / 39.1e-3 / 1000; near(c, 3.91e-4); near(-Math.log10(c), 3.4); near(-Math.log10(c ** 2 / (1e-2 - c)), 4.8); near(10 ** -3.4 / 1e-2, 0.04)
    near(0.1 / 1.1, 0.091); near(-Math.log10(0.06), 1.2, 0.02); near(1.2 / 32, 3.75e-2)
    near(((2e-2 * 13.9) / 25) * 0.25 * 180, 0.5); near(10 ** 10.5, 3.2e10, 0.02); near((5e-2 * 16) / 20, 4e-2)
  })
  it('تطبيقات الوحدة 5', () => {
    const l = Math.LN2 / (8 * 86400); near(l, 1e-6); near(4e9 / l, 4e15); near((4e15 * 131) / NA, 8.7e-7); near((8 / Math.LN2) * Math.log(100), 53)
    near(Math.LN2 / 0.1155, 6); near((4.47e9 / Math.LN2) * Math.log(1.5), 2.6e9); near(0.1155 / 3600, 3.2e-5)
    const dm = 26 * 1.00728 + 30 * 1.00866 - 55.9207; near(dm, 0.52838, 1e-4); near(dm * u, 492); near((dm * u) / 56, 8.79); near(1784 / 235, 7.59)
    const E = 94 * 8.59 + 139 * 8.31 - 235 * 7.59; near(E, 179); near(E * MeV, 2.86e-11); const N = (25e6 * 30 * 86400) / 0.3 / (E * MeV); near(N, 7.5e24); near((N * 235) / NA, 2.9e3, 0.02)
    near(7.72 - 4.44, 3.28); near((NA / 5) * 17.6 * MeV, 3.4e11); near(((NA / 5) * 17.6) / ((NA / 235) * 172), 4.8)
    near((1.66055e-27 * 2.9979e8 ** 2) / 1.6022e-13, 931.5); near((NA / 3) * 2.82e-12, 5.7e11, 0.02)
  })
  it('تطبيقات الوحدة 6', () => {
    near(14 * 4 + 32, 88); near(0.09 / 0.04, 2.25); near((2 * 2) / (1 * 1), 4); near(0.067 * 88, 5.9); near(0.1 * 82, 8.2)
    const x = (0.05 * 10800) / (2 * 96500); near(x, 2.8e-3); near(x * 63.5, 0.18, 0.02); near(2 * x * 107.9, 0.6); near(10 / 65.4, 0.153); near(9650 / 0.2 / 3600, 13.4)
    const xf = (12 - Math.sqrt(144 - 96)) / 6; near(xf, 0.85); near(xf ** 2 / ((1 - xf) * (2 - xf)), 4)
  })
  it('تطبيقات الوحدة 7', () => { near((4 * Math.PI ** 2 * 0.8) / 1.795 ** 2, 9.8); near(2 * Math.PI * Math.sqrt(0.1e-5), 6.3e-3); near(6 * Math.sqrt(1e-4), 0.06) })
})
