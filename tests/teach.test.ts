import { describe, expect, it } from 'vitest'
import katex from 'katex'
import { EXERCISES, PART, strings } from '../src/lib/content'
import { explained } from '../src/lib/free'
import { taughtOf, teachHref } from '../src/lib/ideas'
import { chunks, num, pickVoice, say, species, speech, unit } from '../src/lib/speak'
import { NOTES, PROOFS, RAW, TALKS, exScenes, ideaScenes, proofScenes, type Scene } from '../src/lib/teach'

const hard = EXERCISES.filter(explained), units = [1, 2, 3, 4, 5, 6, 7]
const all: [string, Scene[]][] = [...hard.map((e): [string, Scene[]] => [e.id, exScenes(e, NOTES[e.id])]), ...units.flatMap((n) => [...taughtOf(n).ideas.map((x, i): [string, Scene[]] => [`${n}.${i + 1}`, ideaScenes(x, TALKS[`${n}.${i + 1}`])]), ...taughtOf(n).proofs.map((x, i): [string, Scene[]] => [`d${n}.${i + 1}`, proofScenes(x, PROOFS[`${n}.${i + 1}`])])])]
describe('الأستاذ يشرح: التغطية', () => {
  it('كل تمرين صعب مشروح، ولكل سؤال مفتاحه', () => {
    expect(hard.length).toBeGreaterThan(60)
    expect(hard.filter((e) => !NOTES[e.id]).map((e) => e.id)).toEqual([])
    expect(Object.keys(NOTES).filter((id) => !hard.some((e) => e.id === id))).toEqual([])
    for (const e of hard) { const n = NOTES[e.id]; expect([e.id, n.keys.length]).toEqual([e.id, e.steps.length]); expect([e.id, n.open.length > 40, n.traps.length > 0, n.keep.length > 10]).toEqual([e.id, true, true, true]) }
  })
  it('كل فكرة مرقمة وكل برهان لهما شرح، ولا شرح بلا فكرة', () => {
    const ids = units.flatMap((n) => taughtOf(n).ideas.map((_, i) => `${n}.${i + 1}`)), ds = units.flatMap((n) => taughtOf(n).proofs.map((_, i) => `${n}.${i + 1}`))
    expect(Object.keys(TALKS).sort()).toEqual(ids.sort()); expect(Object.keys(PROOFS).sort()).toEqual(ds.sort())
    expect(ids.length).toBe(132)
    for (const [k, t] of Object.entries(TALKS)) expect([k, t.bs.length > 1, t.keep.length > 10]).toEqual([k, true, true])
    for (const n of units) expect(PART[n].ideas.filter((b) => b.t === 'demo').length).toBe(taughtOf(n).proofs.length)
  })
  it('رابط كل فكرة يفتح شرحها', () => { expect(teachHref(taughtOf(3).ideas[4].k)).toBe('teach/idea/3/5'); expect(teachHref(taughtOf(5).proofs[1].k)).toBe('teach/proof/5/2'); expect(teachHref('idea-1-999')).toBeUndefined() })
  it('صيغ الشرح كلها صحيحة', () => { for (const [, sc] of all) for (const l of sc.flatMap((s) => s.lines)) for (const x of strings(l.bs)) for (const t of x.math ? [x.s] : [...x.s.matchAll(/\$([^$]+)\$/g)].map((m) => m[1])) katex.renderToString(t.replace(/(\d),(?=\d)/g, '$1{,}'), { macros: { '\\nuc': '{}^{#1}_{#2}\\mathrm{#3}' }, strict: false }) }, 30_000)
  it('لا رموز تنصيص ولا شرطات طويلة في نص الشرح', () => { for (const r of RAW) expect(r).not.toMatch(/—|–|\*\*/) })
})
describe('الأستاذ يشرح: النطق', () => {
  it('كل ما يقال عربي: لا LaTeX ولا حروف لاتينية ولا سطر فارغ', () => {
    const bad = all.flatMap(([id, sc]) => sc.flatMap((s) => s.lines.filter((l) => /[A-Za-z\\${}^_*]/.test(l.say) || l.say.replace(/[^\u0621-\u064a]/g, '').length < 2 || /undefined/.test(l.say)).map((l) => `${id}: ${l.say}`)))
    expect(bad).toEqual([])
  })
  it('كل جملة قصيرة يقبلها قارئ المتصفح، ولا يضيع منها شيء', () => { for (const [id, sc] of all) for (const l of sc.flatMap((s) => s.lines)) { const c = chunks(l.say); expect([id, c.every((x) => x.length <= 175 && x)]).toEqual([id, true]); expect(c.join('').replace(/\s/g, '')).toBe(l.say.replace(/\s/g, '')) } })
  it('الأعداد والوحدات', () => {
    expect(num('0,85')).toBe('0 فاصلة 85'); expect(num('0,0126')).toBe('0 فاصلة صفر 126'); expect(num('12')).toBe('12')
    expect(unit('mol\\cdot L^{-1}\\cdot s^{-1}')).toBe('مول لكل لتر لكل ثانية'); expect(unit('m/s^2')).toBe('متر لكل ثانية مربعة'); expect(unit('min')).toBe('دقيقة'); expect(unit('mL')).toBe('ملي لتر'); expect(unit('H_2O')).toBeUndefined()
    expect(say('10\\,000\\,\\mathrm{Bq}')).toBe('10000 بيكرل'); expect(say('20\\,{}^\\circ\\mathrm C')).toBe('20 درجة مئوية'); expect(say('4,0\\times10^{-4}\\,\\mathrm{mol/L}')).toBe('4 فاصلة 0 في عشرة أس ناقص 4 مول لكل لتر')
  })
  it('الصيغ كما تقال في القسم', () => {
    expect(say('\\frac{du_C}{dt}+\\frac1\\tau\\,u_C=\\frac E\\tau')).toBe('مشتق توتر المكثفة زائد واحد على تاو في توتر المكثفة يساوي إي على تاو')
    expect(say('\\frac{d^2x}{dt^2}+\\omega_0^2\\,x=0')).toBe('المشتق الثاني لإكس زائد النبض الذاتي مربع في إكس يساوي 0')
    expect(say('N=N_0\\,e^{-\\lambda t}')).toBe('إن يساوي إن صفر في إي أس ناقص لامدا في الزمن')
    expect(say('T_0=2\\pi\\sqrt{\\frac mk}')).toContain('الجذر التربيعي للكتلة على كا')
    expect(say('x(0)=X_m\\cos\\varphi')).toBe('إكس عند 0 يساوي السعة في جيب تمام فاي')
  })
  it('الكيمياء والنووي', () => {
    expect(species('H_3O^+')).toBe('الهيدرونيوم'); expect(species('Zn^{2+}/Zn')).toBe('شاردة الزنك و الزنك')
    expect(say('\\mathrm{CH_3COOH}+\\mathrm{OH^-}\\to\\mathrm{CH_3COO^-}+\\mathrm{H_2O}')).toBe('حمض الإيثانويك زائد الهيدروكسيد يعطي شاردة الإيثانوات زائد الماء')
    expect(say('\\mathrm{Cu^{2+}}+2e^-=\\mathrm{Cu}')).toBe('شاردة النحاس زائد إلكترونين يعطي النحاس')
    expect(say('\\nuc{235}{92}U+\\nuc10n\\to\\nuc{140}{56}{Ba}+\\nuc{93}{36}{Kr}+3\\,\\nuc10n')).toBe('اليورانيوم 235 زائد نترون يعطي الباريوم 140 زائد الكريبتون 93 زائد 3 نترونات')
  })
  it('السلسلة الطويلة: يقال أولها وآخرها، والحساب مكتوب', () => { expect(say('\\tau=R\\,C=1000\\times100\\times10^{-6}=0,1\\,\\mathrm s')).toBe('تاو يساوي إر في سي يساوي 0 فاصلة 1 ثانية') })
  it('النص: الأعداد والكلمات الفرنسية', () => { expect(speech('عند $t=0$ نجد **0,37** (dosage) على بيان RC.')).toBe('عند الزمن يساوي 0 نجد 0 فاصلة 37 على بيان إر سي.') })
  it('يختار صوتا عربيا، الأقرب إلى الجزائر', () => {
    const v = (lang: string, name = 'x') => ({ lang, name })
    expect(pickVoice([v('fr-FR'), v('en-US')])).toBeUndefined(); expect(pickVoice([v('fr-FR'), v('ar_SA'), v('ar-DZ')])!.lang).toBe('ar-DZ'); expect(pickVoice([v('ar-DZ'), v('ar-SA', 'Google العربية')])!.lang).toBe('ar-SA'); expect(pickVoice([v('arn-CL')])).toBeUndefined()
  })
})
