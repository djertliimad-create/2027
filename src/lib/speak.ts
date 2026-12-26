/** نطق الصيغ بالعربية: يحوّل نصا فيه LaTeX إلى جمل يقرؤها صوت الجهاز كما يقولها الأستاذ أمام السبورة */

const LET: Record<string, string> = { a: 'آ', b: 'بي', c: 'سي', d: 'دي', e: 'إي', f: 'الاحتكاك', g: 'جي', h: 'هاش', i: 'التيار', j: 'جي', k: 'كا', l: 'إل', m: 'الكتلة', n: 'إن', o: 'أو', p: 'بي', q: 'كيو', r: 'إر الصغيرة', s: 'إس', t: 'الزمن', u: 'يو', v: 'السرعة', w: 'دوبل في', x: 'إكس', y: 'إيغريك', z: 'زاد',
  A: 'آ', B: 'بي', C: 'سي', D: 'دي', E: 'إي', F: 'إف', G: 'جي', H: 'هاش', I: 'التيار', J: 'جي', K: 'كا', L: 'إل', M: 'الكتلة المولية', N: 'إن', O: 'أو', P: 'بي', Q: 'كيو', R: 'إر', S: 'إس', T: 'تي', U: 'يو', V: 'الحجم', W: 'العمل', X: 'إكس', Y: 'إيغريك', Z: 'زاد' }
/** الحرف باسمه، لا بمعناه: داخل الأدلة السفلية وأسماء النقط */
const NAME = (c: string) => ({ i: 'إي', I: 'إي', m: 'إم', M: 'إم', t: 'تي', v: 'في', V: 'في', W: 'دوبل في', r: 'إر', f: 'إف' })[c] ?? LET[c] ?? c
const GREEK: Record<string, string> = { alpha: 'ألفا', beta: 'بيتا', gamma: 'غاما', delta: 'دلتا', Delta: 'دلتا', epsilon: 'إبسيلون', varepsilon: 'إبسيلون', eta: 'إيتا', theta: 'ثيتا', lambda: 'لامدا', mu: 'ميو', nu: 'نو', rho: 'رو', sigma: 'سيغما', tau: 'تاو', varphi: 'فاي', phi: 'فاي', omega: 'أوميغا', Omega: 'أوميغا', pi: 'باي', Pi: 'دافعة أرخميدس', ell: 'إل', infty: 'ما لا نهاية' }
/** رموز لها اسم معروف في القسم */
const SYM: Record<string, string> = {
  u_C: 'توتر المكثفة', u_R: 'توتر المقاومة', u_b: 'توتر الوشيعة', u_L: 'توتر الوشيعة', I_0: 'التيار الأعظمي', I_m: 'التيار الأعظمي', I_max: 'التيار الأعظمي',
  E_C: 'طاقة المكثفة', E_C0: 'طاقة المكثفة الابتدائية', C_m: 'التركيز الكتلي', E_L: 'طاقة الوشيعة', E_l: 'طاقة الربط', E_lib: 'الطاقة المحررة', E_c: 'الطاقة الحركية', E_pp: 'الطاقة الكامنة الثقالية', E_pe: 'الطاقة الكامنة المرونية', E_e: 'الطاقة الكهربائية', E_nuc: 'الطاقة النووية', E_th: 'الطاقة الحرارية',
  't_1/2': 'زمن النصف', x_max: 'التقدم الأعظمي', x_f: 'التقدم النهائي', tau_f: 'نسبة التقدم النهائي', v_vol: 'السرعة الحجمية', v_moy: 'السرعة المتوسطة', v_lim: 'السرعة الحدية', v_l: 'السرعة الحدية', v_ell: 'السرعة الحدية', v_max: 'السرعة الأعظمية', v_0: 'السرعة الابتدائية',
  V_E: 'حجم التكافؤ', V_bE: 'حجم التكافؤ', V_aE: 'حجم التكافؤ', V_eq: 'حجم التكافؤ', V_M: 'الحجم المولي', pH_E: 'بي هاش التكافؤ', N_A: 'عدد أفوغادرو', T_0: 'الدور الذاتي', omega_0: 'النبض الذاتي', X_m: 'السعة', K_e: 'الجداء الشاردي', m_p: 'كتلة البروتون', m_n: 'كتلة النترون', m_0: 'الكتلة الابتدائية', n_0: 'كمية المادة الابتدائية', P_nuc: 'الاستطاعة النووية', P_e: 'الاستطاعة الكهربائية', rho_f: 'الكتلة الحجمية للمائع', M_T: 'كتلة الأرض', R_T: 'نصف قطر الأرض', V_T: 'الحجم الكلي', V_0: 'الحجم الابتدائي', P_0: 'الضغط الابتدائي',
}
const SUB: Record<string, string> = { max: 'الأعظمي', min: 'الأصغر', m: 'الأعظمي', f: 'النهائي', i: 'الابتدائي', '1/2': 'النصف', eq: 'عند التوازن', éq: 'عند التوازن', E: 'عند التكافؤ', vol: 'الحجمية', moy: 'المتوسطة', lim: 'الحدي', app: 'المحلي', tot: 'الكلي', T: 'الكلي', lib: 'المحررة', nuc: 'النووية', exp: 'التجريبي', th: 'النظري', ell: 'الحدية', infty: 'عند ما لا نهاية', '0': 'صفر', '1': 'واحد', '2': 'اثنان', '3': 'ثلاثة', '4': 'أربعة', '5': 'خمسة', gaz: 'الغاز' }

/** أسماء الأنواع الكيميائية كما تقال في القسم */
const CHEM: Record<string, string> = {
  'H_3O^+': 'الهيدرونيوم', 'OH^-': 'الهيدروكسيد', 'HO^-': 'الهيدروكسيد', H_2O: 'الماء', CO_2: 'ثنائي أكسيد الكربون', CO: 'أحادي أكسيد الكربون', H_2O_2: 'الماء الأكسجيني', I_2: 'ثنائي اليود', H_2: 'ثنائي الهيدروجين', O_2: 'ثنائي الأكسجين', N_2: 'ثنائي الآزوت', Cl_2: 'ثنائي الكلور', SO_2: 'ثنائي أكسيد الكبريت', NH_3: 'النشادر', HCl: 'كلور الهيدروجين', NaOH: 'هيدروكسيد الصوديوم', NaHCO_3: 'هيدروجينوكربونات الصوديوم', CaCO_3: 'كربونات الكالسيوم', 'Na_2S_2O_3': 'ثيوكبريتات الصوديوم',
  'I^-': 'شاردة اليود', 'Cl^-': 'شاردة الكلور', 'Br^-': 'شاردة البروم', 'BrO_3^-': 'شاردة البرومات', 'S_2O_3^{2-}': 'شاردة الثيوكبريتات', 'S_4O_6^{2-}': 'شاردة رباعي الثيونات', 'S_2O_8^{2-}': 'شاردة بيروكسوثنائي الكبريتات', 'SO_4^{2-}': 'شاردة الكبريتات', 'Cr_2O_7^{2-}': 'شاردة ثنائي الكرومات', 'MnO_4^-': 'شاردة البرمنغنات', 'HCO_3^-': 'شاردة الهيدروجينوكربونات', 'NO_3^-': 'شاردة النترات',
  'H^+': 'شاردة الهيدروجين', 'Na^+': 'شاردة الصوديوم', 'K^+': 'شاردة البوتاسيوم', 'Ag^+': 'شاردة الفضة', 'NH_4^+': 'شاردة الأمونيوم', 'Ca^{2+}': 'شاردة الكالسيوم', 'Zn^{2+}': 'شاردة الزنك', 'Cu^{2+}': 'شاردة النحاس', 'Pb^{2+}': 'شاردة الرصاص', 'Sn^{2+}': 'شاردة القصدير', 'Mg^{2+}': 'شاردة المغنزيوم', 'Mn^{2+}': 'شاردة المنغنيز', 'Fe^{2+}': 'شاردة الحديد الثنائي', 'Fe^{3+}': 'شاردة الحديد الثلاثي', 'Al^{3+}': 'شاردة الألمنيوم', 'Cr^{3+}': 'شاردة الكروم',
  'CH_3COOH': 'حمض الإيثانويك', 'CH_3COO^-': 'شاردة الإيثانوات', HCOOH: 'حمض الميثانويك', 'HCOO^-': 'شاردة الميثانوات', 'C_2H_5COOH': 'حمض البروبانويك', 'C_2H_5COO^-': 'شاردة البروبانوات', 'C_3H_6O_3': 'حمض اللبن', 'C_3H_5O_3^-': 'شاردة اللبنات', 'C_2H_5OH': 'الإيثانول', 'C_4H_9OH': 'البوتانول', 'C_7H_7OH': 'الكحول البنزيلي', 'C_7H_7Cl': 'كلور البنزيل', 'CH_3COOC_2H_5': 'إيثانوات الإيثيل', 'CH_3-COO-C_2H_5': 'إيثانوات الإيثيل', 'H-COO-C_3H_7': 'ميثانوات البروبيل', 'C_2H_5COOC_4H_9': 'بروبانوات البوتيل', 'C_2H_5COCl': 'كلور البروبانويل', RCOOH: 'الحمض', 'RCOO^-': 'شاردة الكربوكسيلات', "RCOOR'": 'الأستر', "R'OH": 'الكحول', 'C=O': 'الكربون والأكسجين', OH: 'الهيدروكسيل', AH: 'الحمض آ هاش', HA: 'الحمض آ هاش', 'A^-': 'الأساس آ ناقص', 'BH^+': 'الحمض بي هاش زائد', 'A_1H': 'الحمض الأول', 'A_2H': 'الحمض الثاني', 'A_1^-': 'أساسه الأول', 'A_2^-': 'أساسه الثاني',
}
const ELEM: Record<string, string> = { H: 'الهيدروجين', He: 'الهيليوم', Li: 'الليثيوم', Be: 'البيريليوم', B: 'البور', C: 'الكربون', N: 'الآزوت', O: 'الأكسجين', F: 'الفلور', Na: 'الصوديوم', Mg: 'المغنزيوم', Al: 'الألمنيوم', Si: 'السيليسيوم', P: 'الفوسفور', S: 'الكبريت', Cl: 'الكلور', K: 'البوتاسيوم', Ar: 'الأرغون', Ca: 'الكالسيوم', Cr: 'الكروم', Fe: 'الحديد', Co: 'الكوبالت', Ni: 'النيكل', Cu: 'النحاس', Zn: 'الزنك', Kr: 'الكريبتون', Sr: 'السترونسيوم', Y: 'الإيتريوم', Zr: 'الزركونيوم', Mo: 'الموليبدان', Tc: 'التكنيسيوم', Ag: 'الفضة', Sn: 'القصدير', Sb: 'الأنتيموان', Te: 'التيلور', I: 'اليود', Xe: 'الكزينون', Cs: 'السيزيوم', Ba: 'الباريوم', La: 'اللانثان', Ce: 'السيريوم', Tl: 'التاليوم', Pb: 'الرصاص', Bi: 'البزموت', Po: 'البولونيوم', At: 'الأستات', Rn: 'الرادون', Ra: 'الراديوم', Ac: 'الأكتينيوم', Th: 'الثوريوم', Pa: 'البروتاكتينيوم', U: 'اليورانيوم', Np: 'النبتونيوم', Pu: 'البلوتونيوم', X: 'النواة إكس', Y1: '' }

// ---- الوحدات ----
const BASE: Record<string, string> = { mol: 'مول', L: 'لتر', m: 'متر', s: 'ثانية', g: 'غرام', V: 'فولط', A: 'أمبير', J: 'جول', W: 'واط', N: 'نيوتن', Pa: 'باسكال', S: 'سيمنس', F: 'فاراد', H: 'هنري', C: 'كولوم', Bq: 'بيكرل', eV: 'إلكترون فولط', K: 'كلفن', h: 'ساعة', min: 'دقيقة', an: 'سنة', ans: 'سنة', jour: 'يوم', jours: 'يوم', j: 'يوم', rad: 'راديان', u: 'وحدة كتل ذرية', '\\Omega': 'أوم', T: 'تسلا', bar: 'بار', atm: 'ضغط جوي', SI: 'وحدة دولية', Hz: 'هرتز', '^\\circC': 'درجة مئوية', tours: 'دورة' }
const PREF: [string, string][] = [['\\mu', 'ميكرو'], ['k', 'كيلو'], ['M', 'ميغا'], ['G', 'جيغا'], ['h', 'هكتو'], ['c', 'سنتي'], ['d', 'ديسي'], ['m', 'ملي'], ['n', 'نانو']]
const base1 = (u: string): string | undefined => { if (BASE[u]) return BASE[u]; for (const [p, w] of PREF) if (u.startsWith(p) && BASE[u.slice(p.length)] && !/^(min|an|ans|j|jours?|u|h|SI)$/.test(u.slice(p.length))) return p === 'k' && u === 'kg' ? 'كيلوغرام' : `${w} ${BASE[u.slice(p.length)]}` }
const POW: Record<string, string> = { '1': '', '2': ' مربع', '3': ' مكعب' }
const FEM = /(ثانية|ساعة|دقيقة|سنة)$/
/** وحدة مركبة: mol·L⁻¹·s⁻¹ ← «مول لكل لتر لكل ثانية». undefined إذا لم تكن وحدة */
export function unit(src: string): string | undefined {
  const s = src.replace(/\\[,;: ]|\s|~|\{\}/g, ''), out: string[] = []; let per = false
  if (!s) return
  for (const x of s.split(/(\\cdot|\/)/)) {
    if (x === '\\cdot') { per = false; continue } if (x === '/') { per = true; continue }
    const m = /^(.+?)(?:\^\{?(-?\d)\}?)?$/.exec(x); if (!m) return
    const w = base1(m[1]) ?? (m[2] === undefined ? base1(x) : undefined); if (!w) return
    const p = m[2] ?? '1', neg = p.startsWith('-') || per, k = POW[p.replace('-', '')]; if (k === undefined) return
    out.push((neg ? 'لكل ' : '') + w + (k && FEM.test(w) ? k + 'ة' : k))
  }
  return out.join(' ')
}
/** اسم نوع كيميائي أو ثنائية، أو undefined */
export function species(src: string): string | undefined {
  const s = src.replace(/\\[,;: ]|\s|~/g, '').replace(/\{-\}/g, '-').replace(/\^\{([+-])\}/g, '^$1')
  if (CHEM[s]) return CHEM[s]; if (ELEM[s]) return ELEM[s]
  if (s.includes('/')) { const p = s.split('/').map(species); return p.every(Boolean) ? p.join(' و ') : undefined }
  // صيغة مجملة أو نصف مفصلة طويلة: يشير إليها ولا يتهجاها
  if (/^\(?[A-Z][A-Za-z0-9_{}()^+\-']*$/.test(s) && /_/.test(s) && /[A-Z].*[A-Z]/.test(s)) return 'المركب المكتوب'
}

// ---- الأعداد ----
/** 0,85 ← «0 فاصلة 85». الأصفار بعد الفاصلة تقال صفرا صفرا */
export const num = (x: string) => { const [a, b] = x.replace('.', ',').split(','); return b === undefined ? a : `${a} فاصلة ${b.replace(/^0+(?=\d)/, (z) => 'صفر '.repeat(z.length))}` }

// ---- الصيغة ----
type Kind = '' | 'num' | 'sym' | 'grp' | 'op' | 'fn' | 'unit' | 'chem'
const FUN: Record<string, string> = { sin: 'جيب', cos: 'جيب تمام', tan: 'ظل', ln: 'اللوغاريتم النيبيري لـ', log: 'اللوغاريتم العشري لـ', exp: 'الأسية لـ' }
const OPS: Record<string, string> = { times: 'في', cdot: 'في', approx: 'يساوي تقريبا', simeq: 'يساوي تقريبا', sim: 'من رتبة', pm: 'زائد أو ناقص', ge: 'أكبر من أو يساوي', geq: 'أكبر من أو يساوي', le: 'أصغر من أو يساوي', leq: 'أصغر من أو يساوي', ll: 'أصغر بكثير من', gg: 'أكبر بكثير من', ne: 'لا يساوي', neq: 'لا يساوي', Rightarrow: '، إذن', Longrightarrow: '، إذن', Leftrightarrow: 'يكافئ', iff: 'يكافئ', leftrightarrow: 'يكافئ', in: 'ينتمي إلى', perp: 'عمودي على', parallel: 'يوازي', propto: 'يتناسب مع', sum: 'مجموع', prod: 'جداء' }
const HALF: Record<string, string> = { '1/2': 'نصف', '1/3': 'ثلث', '1/4': 'ربع', '3/4': 'ثلاثة أرباع', '2/3': 'ثلثا' }
const one = (s: string) => s.replace(/\s+/g, ' ').replace(/ ?(،)( ?،)*/g, '$1').replace(/لـ ال/g, 'لل').replace(/لـ (?=\d)/g, 'للعدد ').replace(/لـ (?=[\u0621-\u064a])/g, 'ل')
  .replace(/(^|\s)2 (نترون|بروتون|إلكترون)(?=\s(?!فولط)|[،.]|$)/g, '$1$2ين').replace(/(^|\s)([3-9]|10) (نترون|بروتون|إلكترون)(?=\s(?!فولط)|[،.]|$)/g, '$1$2 $3ات').trim()

class Say {
  i = 0; out: string[] = []; last: Kind = ''
  constructor(private s: string, private chem = false) {}
  private sub(t: string) { return new Say(t, this.chem).run() }
  private ws() { for (;;) { const m = /^(?:\s+|~|\\[,;:! ]|\\left(?![a-z])|\\right(?![a-z])|\\displaystyle|\\nobreak|\{\})/.exec(this.s.slice(this.i)); if (!m || (m[0] === '{}' && /^\{\}[_^]/.test(this.s.slice(this.i)))) return; this.i += m[0].length } }
  /** ما بين قوسين متوازنين يبدآن عند الموضع الحالي */
  private group(a: string, b: string) { let d = 0, k = this.i; for (; k < this.s.length; k++) { if (this.s[k] === '\\') { k++; continue } if (this.s[k] === a) d++; else if (this.s[k] === b && !--d) break } const r = this.s.slice(this.i + 1, k); this.i = k + 1; return r }
  /** وسيط أمر أو دليل: مجموعة، أو أمر بوسيطه، أو حرف واحد */
  private arg(): string {
    this.ws(); const r = this.s.slice(this.i)
    if (r[0] === '{') return this.group('{', '}')
    const m = /^\\[a-zA-Z]+/.exec(r); if (!m) { this.i++; return r[0] ?? '' }
    this.i += m[0].length; if (/^\\(mathrm|text|vec|sqrt)$/.test(m[0])) return `${m[0]}{${this.arg()}}`; if (/frac$/.test(m[0])) return `${m[0]}{${this.arg()}}{${this.arg()}}`; return m[0]
  }
  private scripts() { let b = '', p = ''; for (;;) { const c = this.s[this.i]; if (c === '_') { this.i++; b = this.arg() } else if (c === '^') { this.i++; p += this.arg() } else if (c === "'") { this.i++; p += "'" } else return { b, p } } }
  /** حدّان متجاوران بينهما ضرب غير مكتوب */
  private put(w: string, k: Kind) { if ((k === 'sym' || k === 'grp' || k === 'num') && (this.last === 'sym' || this.last === 'grp' || this.last === 'unit' || (this.last === 'num' && k !== 'sym'))) this.out.push('في'); if (w) this.out.push(w); this.last = k }
  private power(p: string): string {
    const q = p.replace(/\s/g, ''); if (!q) return ''
    if (/^'+$/.test(q)) return ' فتحة'.repeat(q.length); if (q.startsWith("'")) return ' فتحة' + this.power(q.slice(1))
    if (/^\\circ/.test(q)) return ' درجة'; if (q === '2') return ' مربع'; if (q === '3') return ' مكعب'; if (q === '+') return ' زائد'; if (q === '-') return ' ناقص'; if (q === '*') return ''
    return ` أس ${this.sub(p)}`
  }
  private lower(b: string): string {
    const q = b.replace(/\\mathrm|[{}\s\\]/g, ''); if (!q) return ''; const ion = /[_^][+-]?|[+-]$/.test(q) && species(b.replace(/\\mathrm/g, '').replace(/^\{|\}$/g, '')); if (ion) return ' ' + ion; if (SUB[q]) return ' ' + SUB[q]
    if (/\\text/.test(b)) return ' ' + this.sub(b); if (/^\w+max$/.test(q)) return `${this.lower(q.slice(0, -3))} الأعظمي`; if (/^\d+$/.test(q)) return ' ' + q; if (GREEK[q]) return ' ' + GREEK[q]
    return ' ' + [...q].map((c) => (/\d/.test(c) ? SUB[c] ?? c : c === '/' ? 'على' : NAME(c))).join(' ')
  }
  /** رمز بدليله وأسه: u_C ← «توتر المكثفة» */
  private symbol(key: string, name: string) {
    const { b, p } = this.scripts(), q = b.replace(/\\mathrm|[{}\s\\]/g, ''), known = q && SYM[`${key}_${q}`]
    if (key === 'e' && p === '-' && !b) return this.put('إلكترون', 'chem')
    const pH = key === 'pK' && q ? `بي كا ${[...q].map(NAME).join(' ')}` : ''
    this.put((known || pH || (key === 'M' && q ? 'إم' : name) + this.lower(b)) + this.power(p), 'sym'); this.call(key)
  }
  /** x(t) ← «بدلالة الزمن»، و x(0) ← «عند 0»، و m(U) ← «لـ اليورانيوم». وإلا فالقوس جداء */
  private call(key: string) {
    if (this.s[this.i] !== '(' && !/^\\left\(/.test(this.s.slice(this.i))) return
    const at = this.i; if (this.s[at] !== '(') this.i += 5
    const c = this.group('(', ')').replace(/\\right$/, '').trim()
    if (/^t$/.test(c)) this.out.push('بدلالة الزمن')
    else if (/^(\\(mathrm|text|nuc)|[A-Z]\)?$|M_?\d?\^)/.test(c)) {
      const w = /^M/.test(c) ? 'شوارد المعدن' : this.sub(c), of = ({ n: 'كمية مادة', m: 'كتلة', V: 'حجم', v: 'سرعة', N: 'عدد أنوية' } as Record<string, string>)[key]
      if (of && this.out.at(-1) === LET[key]) this.out[this.out.length - 1] = `${of} ${w}`; else this.out.push('لـ ' + w)
    }
    else if (/^[uiqxvNAmn]/.test(key) && /^\d+(,\d+)?$/.test(c)) this.out.push('عند ' + num(c))
    else if (!/^[RrLCk]$/.test(key) && /^(0(\^\{?[+-]\}?)?|\\tau|\\infty|t_.+|[\d,]+(\s|\\,)*(\\,)?\\mathrm.*|\\d?t?frac\\?\w+\s*\w?|T_0)$/.test(c)) this.out.push('عند ' + this.sub(c))
    else { this.i = at; return }
    this.last = 'sym'
  }
  private frac(a: string, b: string) {
    const h = HALF[`${a.trim()}/${b.trim()}`]; if (h) return h
    const da = /^\s*d(?:\^\{?2\}?)?(?![a-zA-Z]*\s*=)\s*(.*)$/s.exec(a), db = /^\s*d\s*(\\?[a-zA-Z]+(?:_\{?\w+\}?)?)\s*(\^\{?2\}?)?\s*$/.exec(b)
    if (da && db) { const w = db[2] ? 'المشتق الثاني لـ' : 'مشتق'; return da[1].trim() ? `${w} ${this.sub(da[1])}${db[1] === 't' ? '' : ' بالنسبة إلى ' + this.sub(db[1])}` : w }
    const A = this.sub(a), B = this.sub(b), sum = (t: string) => { let d = 0; return [...t.replace(/\^\{[^{}]*\}|\^[+-]/g, '').slice(1)].some((c) => { if ('({['.includes(c)) d++; if (')}]'.includes(c)) d--; return !d && (c === '+' || c === '-') }) }
    const long = sum(a) || A.split(' ').length > 9
    return `${A === '1' ? 'واحد' : A}${long ? '، الكل على ' : ' على '}${sum(b) ? 'المقام ' : ''}${B}${sum(b) || long ? '،' : ''}`
  }
  run(): string {
    const s = this.s
    while (this.ws(), this.i < s.length) {
      const r = s.slice(this.i), c = r[0]; let m: RegExpExecArray | null
      if ((m = /^\d+(?:(?:\\,|\\ |~)\d{3}(?!\d))*(?:(?:,|\.|\{,\})\d+)?/.exec(r))) {
        this.i += m[0].length; const v = m[0].replace(/\\,|\\ |~/g, '').replace('{,}', ',')
        if (s[this.i] === '^') { const { p } = this.scripts(), q = p.replace(/\s/g, ''); this.put(/^\\circ/.test(q) && !/C/.test(q) ? `${num(v)} درجة` : q === '+' ? `${v} زائد` : q === '-' ? `${v} ناقص` : v === '10' && !/^\\circ/.test(q) ? `عشرة أس ${this.sub(p)}` : num(v) + this.power(p), 'num') } else this.put(num(v), 'num')
      } else if ((m = /^[ABCDMO]{2}(?![a-zA-Z_^'])/.exec(r))) { this.i += 2; this.put(`المسافة ${[...m[0]].map(NAME).join(' ')}`, 'sym') }
      else if ((m = /^p([HK])/.exec(r))) { this.i += 2; this.symbol('p' + m[1], m[1] === 'H' ? 'بي هاش' : 'بي كا') }
      else if ((m = /^d(?=\s*(\\[a-z]+|[a-zA-Z]))/.exec(r)) && /^d\s*(t|x|v|q|i|u|y|z|m|n|N|E|\\ell)(?![a-z])/.test(r) && !/[a-zA-Z]\s*$/.test(s.slice(0, this.i))) { this.i++; this.put('دي', 'fn') }
      else if (/[a-zA-Z]/.test(c)) { this.i++; this.symbol(c, LET[c]) }
      else if (c === '{') { const g = this.group('{', '}'); if (g) { const w = this.sub(g), { p } = this.scripts(); this.put(w + this.power(p), 'grp') } else { const { b, p } = this.scripts(); if (/circ/.test(p)) this.out.push('درجة'); else this.out.push(this.lower(b)) } }
      else if (c === '(') { const g = this.group('(', ')').replace(/\\right$/, ''), w = this.sub(g), { p } = this.scripts(), q = this.power(p); this.put(/;/.test(g) ? `النقطة ${w}` : / /.test(w) && this.last !== 'fn' ? `قوس ${w}،${q}` : w + q, 'grp') }
      else if (c === '[') {
        const g = this.group('[', ']').replace(/\\right$/, ''), { b, p } = this.scripts(), w = this.sub(g)
        this.put((/^\s*\\mathrm|^\s*[A-Z]/.test(g) ? `تركيز ${w}` : `قوس ${w}،`) + this.lower(b) + this.power(p), 'grp'); this.call('[')
      }
      else if (c === '\\') this.command()
      else {
        this.i++; const half = this.chem
        const w = ({ '+': 'زائد', '-': 'ناقص', '−': 'ناقص', '=': half ? 'يعطي' : 'يساوي', '<': 'أصغر من', '>': 'أكبر من', '/': 'على', ':': '،', ';': '،', ',': '،', '|': '', '!': '', '*': 'في', '%': 'بالمئة', '.': '،', "'": 'فتحة' } as Record<string, string>)[c]
        if (w === undefined) { this.out.push(c); continue } if (w) this.out.push(w); this.last = 'op'
      }
    }
    return one(this.out.join(' '))
  }
  private command() {
    const s = this.s, m = /^\\([a-zA-Z]+|.)/.exec(s.slice(this.i))!, k = m[1]; this.i += m[0].length
    if (k === '%') { this.out.push('بالمئة'); this.last = 'unit'; return }
    if (/^[dt]?frac$/.test(k)) { const a = this.arg(), b = this.arg(), w = this.frac(a, b), { p } = this.scripts(); return this.put(w + this.power(p), w === 'مشتق' || w === 'المشتق الثاني لـ' ? 'fn' : 'grp') }
    if (k === 'sqrt') { this.ws(); if (s[this.i] === '[') this.group('[', ']'); const a = this.sub(this.arg()); return this.put(/ /.test(a) ? `الجذر التربيعي لـ ${a}،` : `جذر ${a}`, 'grp') }
    if (k === 'mathrm' || k === 'mathbf' || k === 'operatorname') {
      let t = this.arg(); for (;;) { const c = s[this.i]; if (c === '^' || c === '_') { this.i++; const a = this.arg(); t += `${c}{${a}}` } else break }
      const q = t.replace(/([_^])\{([+-]|\w)\}/g, '$1$2').replace(/\^\{\\circ\}/g, '^\\circ'), num = this.last === 'num' || this.last === 'grp' || this.last === 'unit'
      const u = unit(q), x = species(q), dec = /[_+]|[^-]\-$/.test(q)
      if (u && !dec && !this.chem && (num || !x)) { this.out.push(u); this.last = 'unit'; return }
      if (x) { this.out.push((this.last === 'num' ? 'من ' : '') + x); this.last = 'chem'; return }
      if (u) { this.out.push(u); this.last = 'unit'; return }
      return this.put(this.sub(q), 'sym')
    }
    if (k === 'text') { const a = this.arg(); this.out.push(unit(a.trim()) ?? speech(a)); this.last = 'chem'; return }
    if (k === 'nuc') {
      const A = this.arg(), Z = this.arg(), X = this.arg().replace(/\s/g, ''), a = A.replace(/\s/g, '')
      const w = X === 'n' ? 'نترون' : X === 'p' ? 'بروتون' : /^e/.test(X) ? (Z.includes('-') ? 'إلكترون' : 'بوزيترون') : X === 'H' && a === '2' ? 'الدوتيريوم' : X === 'H' && a === '3' ? 'التريتيوم' : `${ELEM[X] ?? this.sub(X)} ${this.sub(A)}`
      this.out.push(w); this.last = 'chem'; return
    }
    if (k === 'vec' || k === 'overrightarrow') { let a = this.arg().replace(/[\s{}]/g, ''), { b } = this.scripts(); if (/^\w+_\w+$/.test(a)) [a, b] = a.split('_'); return this.put(`شعاع ${GREEK[a.replace('\\', '')] ?? { v: 'السرعة', a: 'التسارع', P: 'الثقل', F: 'القوة', g: 'الجاذبية' }[a] ?? [...a].map(NAME).join(' ')}${b === 'G' ? '' : this.lower(b)}`, 'sym') }
    if (k === 'dot' || k === 'ddot') { const a = this.sub(this.arg()); return this.put(`${k === 'dot' ? 'المشتق الأول' : 'المشتق الثاني'} لـ ${a}`, 'sym') }
    if (k === 'lvert') { const e = s.indexOf('\\rvert', this.i), a = s.slice(this.i, e); this.i = e + 6; return this.put(`القيمة المطلقة لـ ${this.sub(a)}`, 'grp') }
    if (k === 'xrightarrow') { const a = this.arg(); this.out.push(`يعطي بتفكك ${this.sub(a)}`); this.last = 'op'; return }
    if (k === 'to' || k === 'rightarrow' || k === 'longrightarrow' || k === 'rightleftharpoons') { this.out.push(this.chem ? 'يعطي' : 'يؤول إلى'); this.last = 'op'; return }
    if (k === 'qquad' || k === 'quad') { this.out.push('،'); this.last = 'op'; return }
    if (k === 'rule') { this.arg(); this.arg(); return }
    if (FUN[k]) { const { b, p } = this.scripts(); this.put(FUN[k] + this.lower(b) + this.power(p), this.last === '' || this.last === 'op' ? 'op' : 'grp'); this.last = 'fn'; return }
    if (OPS[k]) { if (k === 'sum') this.scripts(); this.out.push(OPS[k]); this.last = 'op'; return }
    if (k === 'Delta' || k === 'delta') { this.put('دلتا', 'sym'); this.last = 'fn'; return }
    if (GREEK[k]) return this.symbol(k, GREEK[k])
    if (k === 'circ') { this.out.push('درجة'); return }
    this.last = 'op'
  }
}
const isChem = (t: string) => (/\\mathrm.*[=+].*\\mathrm/.test(t) && !t.replace(/\\mathrm\s*(\{(?:[^{}]|\{[^{}]*\})*\}|\w)|e\^-|\\[,;: ]/g, '').replace(/[\d+=\s]/g, '')) || /\\(to|rightleftharpoons|xrightarrow|longrightarrow)(?![a-z])/.test(t) ? /\\(mathrm|nuc|text)/.test(t) : /e\^-/.test(t) && /\\mathrm/.test(t)
/** طرف مكتوب بالأرقام والوحدات فقط */
const digits = (t: string) => !/[a-zA-Z]/.test(t.replace(/\\mathrm\s*(\{(?:[^{}]|\{[^{}]*\})*\}|\w)|\\text\{[^{}]*\}/g, '').replace(/\\(times|[dt]?frac|cdot|left|right|sqrt|ln|log|sin|cos|tan|circ|pi|qquad|quad)(?![a-z])/g, '').replace(/e(?=\^)/g, ''))
/** يقسم عند فاصل خارج كل قوس */
function cut(t: string, re: RegExp): string[] {
  const out: string[] = []; let d = 0, from = 0
  for (const m of t.matchAll(/\\(?:[a-zA-Z]+|.)|[{}()[\]=]/g)) { const x = m[0]; if ('{(['.includes(x)) d++; else if ('})]'.includes(x)) d--; else if (!d && re.test(x)) { out.push(t.slice(from, m.index), x); from = m.index + x.length } }
  return [...out, t.slice(from)]
}
const count = (t: string) => t.split(' ').length
/** صيغة كاملة. السلسلة الطويلة a=b=c=d مكتوبة على السبورة كلها، والصوت يقول أولها وآخرها */
export function say(src: string): string {
  const out: string[] = [], tex = src.replace(/\\mathrm\{\{\}\^\{?\\circ\}?\s*C\}|(?:\{\})?\^\{?\\circ\}?\s*\\mathrm\s*(?:C|\{C\})/g, '\\text{درجة مئوية}')
  for (const x of cut(tex, /^\\(Rightarrow|Longrightarrow|qquad|quad)$/)) {
    if (/^\\(Right|Long)/.test(x)) { out.push('، إذن'); continue } if (/^\\q/.test(x)) { if (out.length && !/إذن$/.test(out.at(-1)!)) out.push('،'); continue }
    if (!x.trim()) continue
    const ax = /^\(O([xyz])\)$/.exec(x.trim()); if (ax) { out.push(`المحور أو ${LET[ax[1]]}`); continue }
    if (/^\([^();]*\)$/.test(x.trim())) { out.push(new Say(x.trim().slice(1, -1), isChem(x)).run()); continue }
    if (isChem(x)) { out.push(new Say(x, true).run()); continue }
    const p = cut(x, /^(=|\\approx)$/), sides = p.filter((_, i) => !(i % 2)), ops = p.filter((_, i) => i % 2)
    let keep = sides.map((_, i) => i); if (sides.length > 2) keep = keep.filter((i) => !i || i === sides.length - 1 || !digits(sides[i]))
    const read = (ks: number[]) => ks.map((i) => (i ? `${ops[i - 1] === '=' ? 'يساوي' : 'يساوي تقريبا'} ` : '') + new Say(sides[i]).run()).join(' ')
    let w = read(keep); if (keep.length > 2 && count(w) > 24) w = read([0, sides.length - 1]); out.push(w)
  }
  return one(out.join(' '))
}
const LATIN: Record<string, string> = { pH: 'بي هاش', RC: 'إر سي', RL: 'إر إل', LC: 'إل سي', RLC: 'إر إل سي', MeV: 'ميغا إلكترون فولط', mL: 'ملي لتر', GPS: 'جي بي إس', u: 'وحدة كتل ذرية' }
/** نص الشرح كما ينطق: بلا LaTeX ولا رموز */
export const speech = (s: string): string => one(s.split(/(\$[^$]+\$)/).map((x) => (x.startsWith('$') ? ` ${say(x.slice(1, -1))} `
  : x.replace(/^\{[^}]*\}|\*\*/g, '').replace(/\([^()\u0600-\u06ff]*[A-Za-z]{3,}[^()\u0600-\u06ff]*\)/g, ' ').replace(/\d+[.,]\d+/g, num).replace(/%/g, ' بالمئة ')
    .replace(/[A-Za-zÀ-ÿ]+/g, (w) => LATIN[w] ?? (w.length < 4 ? [...w].map((c) => NAME(c)).join(' ') : ' ')).replace(/[«»"()[\]]/g, ' ').replace(/⇒|→/g, '، إذن ').replace(/=/g, ' يساوي '))).join('')).replace(/\s+([.،:؛؟!])/g, '$1').replace(/،(?=[.:؟!])/g, '')

// ---- الصوت: قارئ الجهاز نفسه، دون إنترنت ودون تكلفة ----
/** جمل قصيرة: بعض المتصفحات تقطع النص الطويل في منتصفه */
export function chunks(t: string, max = 170): string[] {
  const out: string[] = []
  for (const x of t.match(/[^.؟!؛]+[.؟!؛]*\s*/g) ?? []) for (const y of x.length > max ? x.match(/[^،:]+[،:]*\s*/g) ?? [x] : [x]) for (const w of y.length > max ? y.match(new RegExp(`.{1,${max}}(?:\\s|$)`, 'g')) ?? [y] : [y]) {
    const last = out.at(-1); if (last && (last + w).length <= max && !/[.؟!]\s*$/.test(last)) out[out.length - 1] = last + w; else if (w.trim()) out.push(w)
  }
  return out.map((x) => x.trim())
}
/** زمن قراءة سطر، بالمللي ثانية: للشرح دون صوت */
export const readMs = (t: string, rate = 1) => Math.max(2200, (900 + t.length * 82) / rate)
const LIKE = ['ar-DZ', 'ar-TN', 'ar-MA', 'ar-SA', 'ar-EG', 'ar']
type V = Pick<SpeechSynthesisVoice, 'lang' | 'name'>
/** أحسن صوت عربي في الجهاز: الأصوات الطبيعية أولا، ثم الأقرب إلى الجزائر */
export function pickVoice<T extends V>(vs: T[]): T | undefined {
  const ar = vs.filter((v) => /^ar\b/i.test(v.lang.replace('_', '-'))), at = (v: V) => { const i = LIKE.findIndex((l) => v.lang.replace('_', '-').startsWith(l)); return (/natural|neural|online|google|premium|enhanced/i.test(v.name) ? 0 : 10) + (i < 0 ? 9 : i) }
  return ar.sort((a, b) => at(a) - at(b))[0]
}
const synth = () => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : undefined)
export const voices = () => { try { return synth()?.getVoices() ?? [] } catch { return [] } }
export const watchVoices = (f: () => void) => { const s = synth(); s?.addEventListener?.('voiceschanged', f); return () => s?.removeEventListener?.('voiceschanged', f) }
let turn = 0, hold: SpeechSynthesisUtterance | undefined
/** ينطق النص ثم ينادي done. تعيد دالة توقفه. blocked: المتصفح يشترط نقرة قبل أول صوت */
export function talk(text: string, o: { voice: SpeechSynthesisVoice; rate: number; done(): void; blocked(): void }): () => void {
  const s = synth()!, me = ++turn, cs = chunks(text); let i = 0, timer: ReturnType<typeof setTimeout> | undefined
  const next = () => {
    if (me !== turn) return; clearTimeout(timer); if (i >= cs.length) return o.done()
    const t = cs[i++], u = new SpeechSynthesisUtterance(t); let over = false; const end = () => { if (!over) { over = true; next() } }
    u.voice = o.voice; u.lang = o.voice.lang; u.rate = o.rate; u.onend = end
    u.onerror = (e) => { if (me !== turn || e.error === 'canceled' || e.error === 'interrupted') return; if (e.error === 'not-allowed') { turn++; clearTimeout(timer); o.blocked() } else timer = setTimeout(end, readMs(t, o.rate)) }
    // بعض الأجهزة لا تعلن نهاية الكلام: لا نبقى عالقين
    timer = setTimeout(end, readMs(t, o.rate) * 2 + 5000); hold = u; s.speak(hold)
  }
  s.cancel(); next()
  return () => { clearTimeout(timer); if (me === turn) { turn++; s.cancel() } }
}
