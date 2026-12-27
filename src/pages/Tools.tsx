import { useMemo, useRef, useState, type ReactNode } from 'react'
import { STREAMS, type Stream } from '../content/units'
import { CHECK, READ, mins, perPoint, total } from '../lib/coach'
import { daysTo, useStore } from '../lib/store'
import { ATOMS, CONSTS, CalcError, DIMS, DYES, LAMBDA, PKA, atomsTex, calc, convert, molar, sci, sig, trim } from '../lib/tools'
import { Icon, M, Rich } from '../ui/bits'
import { Tabs } from './Review'

const SUB = [['', 'الحاسبة'], ['units', 'الوحدات'], ['data', 'الثوابت والمعطيات'], ['info', 'معلومات البكالوريا']] as const
export function ToolsPage({ tab }: { tab?: string }) {
  const t = SUB.find(([k]) => k === tab)?.[0] ?? ''
  return <><header className="top"><h1>المراجعة</h1><Tabs on="tools" /></header><div className="toolpage"><nav className="chips" aria-label="الأدوات">{SUB.map(([k, l]) => <a key={k} href={`#tools${k && '/' + k}`} className={k === t ? 'on' : ''} aria-current={k === t ? 'page' : undefined}>{l}</a>)}</nav>
    {t === 'units' ? <Units /> : t === 'data' ? <Data /> : t === 'info' ? <Info /> : <Calculator />}</div></>
}
const num = (s: string) => { const v = Number(s.trim().replace(',', '.').replace(/[×x*]\s*10\^?/, 'e')); return s.trim() && Number.isFinite(v) ? v : undefined }
/** كتابة الوحدة نصا داخل القوائم */
const text = (u: string) => u.replace(/\\mu ?/g, 'µ').replace(/\{\}\^\\circ ?/g, '°').replace('^2', '²').replace('^3', '³').replace(/\*/g, '·')
const U = ({ u }: { u: string }) => <M t={`\\mathrm{${u.replace(/\*/g, '\\cdot ')}}`} />

const KEYS = ['sin(', 'cos(', 'tan(', 'ln(', 'log(', '√(', '(', ')', '^', '²', '×10^', 'π', '7', '8', '9', '÷', 'e^', '⌫', '4', '5', '6', '×', 'ans', 'C', '1', '2', '3', '-', '=', '0', ',', '+']
const SAY: Record<string, string> = { '⌫': 'احذف حرفا', C: 'امسح الكل', '=': 'احفظ النتيجة', ans: 'النتيجة السابقة', '^': 'أس', '²': 'مربع', '×10^': 'ضرب عشرة أس', '√(': 'جذر' }
function Calculator() {
  const [x, setX] = useState(''), [deg, setDeg] = useState(true), [n, setN] = useState(3), [log, setLog] = useState<{ x: string; v: number }[]>([]), inp = useRef<HTMLInputElement>(null), ans = log[0]?.v
  const r = useMemo(() => { if (!x.trim()) return undefined; try { return { v: calc(x, { deg, ans }) } } catch (e) { return { err: e instanceof CalcError ? e.message : 'عبارة غير مفهومة' } } }, [x, deg, ans])
  const put = (k: string) => {
    const e = inp.current!, a = e.selectionStart ?? x.length, b = e.selectionEnd ?? a; let y = x, at = a
    if (k === 'C') { y = ''; at = 0 } else if (k === '⌫') { const from = a === b ? Math.max(0, a - (/(?:sin|cos|tan|log|ans)\(?$/.exec(x.slice(0, a))?.[0].length ?? (/(?:ln\(|√\(|×10\^|e\^)$/.exec(x.slice(0, a))?.[0].length ?? 1))) : a; y = x.slice(0, from) + x.slice(b); at = from }
    else if (k === '=') return save(); else { y = x.slice(0, a) + k + x.slice(b); at = a + k.length }
    setX(y); requestAnimationFrame(() => { e.focus({ preventScroll: true }); e.setSelectionRange(at, at) })
  }
  const save = () => { if (r?.v !== undefined) { setLog([{ x, v: r.v }, ...log].slice(0, 8)); setX('') } }
  return <div className="coach"><div><section className="pane calc"><div className="cin"><input ref={inp} dir="ltr" value={x} onChange={(e) => setX(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); save() } }} inputMode={matchMedia('(pointer:coarse)').matches ? 'none' : 'text'} autoComplete="off" spellCheck={false} aria-label="العبارة" placeholder="6,67×10^-11×5,97×10^24÷(6,4×10^6)^2" />
      <output dir="ltr" aria-live="polite">{r?.v !== undefined ? <><b>{sig(r.v, n)}</b>{sig(r.v, n) !== sci(r.v, n) && r.v !== 0 && <span>{sci(r.v, n)}</span>}</> : <i dir="rtl">{r?.err ?? 'اكتب عبارة، أو استعمل الأزرار'}</i>}</output></div>
      <div className="cset"><div className="seg" role="radiogroup" aria-label="وحدة الزوايا">{([[true, 'درجة'], [false, 'راديان']] as const).map(([v, l]) => <button key={l} role="radio" aria-checked={deg === v} className={deg === v ? 'on' : ''} onClick={() => setDeg(v)}>{l}</button>)}</div><label>أرقام معنوية <select value={n} onChange={(e) => setN(+e.target.value)}>{[2, 3, 4, 5, 6, 8].map((v) => <option key={v}>{v}</option>)}</select></label></div>
      <div className="keys" dir="ltr">{KEYS.map((k) => <button key={k} className={k === '=' ? 'eq' : k === '0' ? 'dg w2' : /^[\d,]$/.test(k) ? 'dg' : ''} aria-label={SAY[k]} onClick={() => put(k)}>{k.replace('(', '') || k}</button>)}</div>
      <h3>ثوابت</h3><div className="chips consts" dir="ltr">{CONSTS.map((c) => <button key={c.k} title={c.name} aria-label={c.name} onClick={() => put(c.k)}><M t={c.tex} /></button>)}</div></section></div>
    <div><section className="pane"><h2>حسابات سابقة</h2>{log.length ? <ul className="clog">{log.map((l, i) => <li key={i}><button onClick={() => setX(l.x)}><bdi dir="ltr">{l.x}</bdi><b dir="ltr">{sig(l.v, n)}</b></button></li>)}</ul> : <p className="muted">اضغط = فتُحفظ النتيجة هنا، وتستعملها بعدها بالزر ans.</p>}</section>
      <Molar />
      <section className="pane"><h2>حتى لا يخطئ حسابك</h2><ul className="has"><li>حوّل كل مقدار إلى وحدته الدولية قبل التعويض.</li><li>في الاهتزازات والـ <bdi dir="ltr">cos(ω₀t+φ)</bdi> اضبط الحاسبة على الراديان.</li><li>اكتب النتيجة بعدد الأرقام المعنوية لأقل المعطيات دقة.</li></ul></section></div></div>
}
function Molar() {
  const [f, setF] = useState('CH3COOH'), r = molar(f)
  return <section className="pane"><h2>الكتلة المولية</h2><label className="fld"><span>الصيغة</span><input dir="ltr" value={f} onChange={(e) => setF(e.target.value)} autoCapitalize="off" autoComplete="off" spellCheck={false} placeholder="CuSO4.5H2O" /></label>{typeof r === 'string' ? <p className="muted">{r}.</p> : <div className="scroll"><M t={`M=${atomsTex(r.atoms)}=${String(r.M).replace('.', ',')}\\,\\mathrm{g/mol}`} d /></div>}</section>
}
function Units() {
  const [i, setI] = useState(0), [v, setV] = useState('1'), [from, setFrom] = useState(2), d = DIMS[i], f = Math.min(from, d.units.length - 1), x = num(v)
  return <div className="coach"><div><section className="pane"><h2>حوّل</h2><div className="chips small">{DIMS.map((y, j) => <button key={y.name} className={i === j ? 'on' : ''} aria-pressed={i === j} onClick={() => { setI(j); setFrom(0) }}>{y.name}</button>)}</div>
      <div className="pair conv"><label className="fld"><span>القيمة</span><input dir="ltr" inputMode="text" value={v} onChange={(e) => setV(e.target.value)} placeholder="1,6e-19" /></label><label className="fld"><span>من وحدة</span><select dir="ltr" value={f} onChange={(e) => setFrom(+e.target.value)}>{d.units.map(([u], j) => <option key={u} value={j}>{text(u)}</option>)}</select></label></div>
      {x === undefined ? <p className="muted">اكتب عددا، مثل 0,25 أو 1,6e-19.</p> : <table className="outs"><tbody>{d.units.map(([u], j) => j !== f && <tr key={u}><td dir="ltr"><b>{trim(sig(convert(d, x, f, j), 6))}</b></td><td dir="ltr"><U u={u} /></td></tr>)}</tbody></table>}
      {d.note && <p className="muted"><Rich s={d.note} /></p>}</section></div>
    <div><section className="pane"><h2>البادئات</h2><div className="scroll"><table><tbody>{[['ميغا', 'M', '10^6'], ['كيلو', 'k', '10^3'], ['ميلي', 'm', '10^{-3}'], ['ميكرو', '\\mu', '10^{-6}'], ['نانو', 'n', '10^{-9}'], ['بيكو', 'p', '10^{-12}']].map(([a, b, c]) => <tr key={a}><td>{a}</td><td dir="ltr"><M t={`\\mathrm{${b}}`} /></td><td dir="ltr"><M t={c} /></td></tr>)}</tbody></table></div></section>
      <section className="pane"><h2>أخطاء شائعة</h2><ul className="has"><li><Rich s="$1\,\mathrm{mol/L}=1000\,\mathrm{mol/m^3}$: ضروري في قانون الناقلية." /></li><li><Rich s="$1\,\mathrm{cm^2}=10^{-4}\,\mathrm{m^2}$ و $1\,\mathrm{cm^3}=10^{-6}\,\mathrm{m^3}$." /></li><li><Rich s="للنشاط بـ $\mathrm{Bq}$ يجب أن يكون $\lambda$ بـ $\mathrm{s^{-1}}$." /></li></ul></section></div></div>
}
const Table = ({ title, head, rows, note }: { title: string; head: string[]; rows: ReactNode[][]; note?: string }) => <section className="pane"><h2>{title}</h2><div className="scroll"><table className={`t${head.length}`}><thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div>{note && <p className="muted"><Rich s={note} /></p>}</section>
const big = (v: number, max = 8) => { const p = String(+v.toPrecision(max)); return Math.abs(v) >= 1e5 && !p.includes('e') && /0{4,}$/.test(p) ? v.toExponential() : p }
const tex = (v: number, s = big(v)) => { const [m, e] = s.split('e'); return (m === '1' && e ? '' : m.replace('.', ',') + (e ? '\\times' : '')) + (e ? `10^{${+e}}` : '') }
const Data = () => <div className="data"><Table title="الثوابت الفيزيائية" head={['الثابت', 'الرمز', 'في التمارين', 'القيمة المرجعية', 'الوحدة']} rows={CONSTS.map((c) => [<>{c.name}{c.note && <small><Rich s={c.note} /></small>}</>, <M t={c.tex} />, <M t={tex(c.use)} />, <M t={tex(c.exact, big(c.exact, 9))} />, <U u={c.unit} />])} note="استعمل دائما القيمة المعطاة في نص التمرين. القيم المرجعية من CODATA 2022 والنظام الدولي للوحدات." />
  <div className="two"><Table title="الناقلية النوعية المولية" head={['الشاردة', 'λ']} rows={LAMBDA.map(([a, v]) => [<M t={`\\mathrm{${a}}`} />, <M t={String(v).replace('.', ',')} />])} note="عند $25\,{}^\circ\mathrm C$، بـ $\mathrm{mS\cdot m^2/mol}$. اقسم على 1000 لتنتقل إلى $\mathrm{S\cdot m^2/mol}$." />
    <div><Table title="ثوابت الحموضة" head={['الحمض', 'الأساس', 'pKa']} rows={PKA.map(([a, b, v]) => [<M t={`\\mathrm{${a}}`} />, <M t={`\\mathrm{${b}}`} />, <M t={String(v).replace('.', ',')} />])} note="عند $25\,{}^\circ\mathrm C$. الجداء الشاردي للماء $K_e=10^{-14}$." />
      <Table title="الكواشف الملونة" head={['الكاشف', 'مجال التغير', 'لون الحمض', 'لون الأساس']} rows={DYES.map(([a, b, c, d]) => [a, <bdi dir="ltr">{b}</bdi>, c, d])} /></div></div>
  <section className="pane"><h2>الكتل المولية الذرية</h2><ul className="atoms" dir="ltr">{Object.entries(ATOMS).map(([a, v]) => <li key={a}><b>{a}</b><span>{String(v).replace('.', ',')}</span></li>)}</ul><p className="muted">بـ <U u="g/mol" />، مقربة كما في التمارين.</p></section></div>

const NEWS = '27 ديسمبر 2026', Ext = ({ h, children }: { h: string; children: ReactNode }) => <a href={h} target="_blank" rel="noopener">{children}</a>
function Info() {
  const s = useStore(), left = daysTo(s.examDate)
  return <div className="coach"><div><section className="pane"><h2>اختبار العلوم الفيزيائية</h2><div className="scroll"><table><thead><tr><th>الشعبة</th><th>المدة</th><th>المعامل</th><th>لكل نقطة</th></tr></thead><tbody>{(Object.keys(STREAMS) as Stream[]).map((k) => <tr key={k} className={k === s.stream ? 'mineline' : ''}><td>{STREAMS[k].name}</td><td>{STREAMS[k].hours === 3.5 ? '3 سا 30 د' : '4 سا 30 د'}</td><td>{STREAMS[k].coef}</td><td>{mins(perPoint(k))}</td></tr>)}</tbody></table></div>
      <ul className="has"><li>موضوعان على الاختيار، تجيب عن واحد فقط، من 20 نقطة.</li><li>حصة النقطة محسوبة بعد طرح {READ} دقيقة للقراءة و{CHECK} للمراجعة من {total(s.stream)} دقيقة.</li></ul><div className="acts"><a className="btn sm" href="#exam">موضوع بالوقت</a><a className="btn ghost sm" href="#coach/time">تنظيم الوقت</a></div></section>
      <section className="pane"><h2>جديد هذه السنة</h2><ul className="has news"><li><b>المعاملات والمواقيت لم تتغير.</b> ألغت وزارة التربية بالقرار رقم 36 (9 سبتمبر 2026) القرار رقم 20 (28 جويلية 2026) الذي عدّل مواقيت ومعاملات الثانوي، فبقيت كما كانت في الموسم الماضي. <span className="srcs"><Ext h="https://www.echoroukonline.com/%D8%B1%D8%B3%D9%85%D9%8A%D8%A7-%D8%A5%D9%84%D8%BA%D8%A7%D8%A1-%D9%82%D8%B1%D8%A7%D8%B1-28-%D8%AC%D9%88%D9%8A%D9%84%D9%8A%D8%A9-%D8%A7%D9%84%D8%AE%D8%A7%D8%B5-%D8%A8%D8%A7%D9%84%D9%85%D9%88%D8%A7">الشروق</Ext>، <Ext h="https://www.elkhabar.com/nation/%D8%B1%D8%B3%D9%85%D9%8A%D8%A7-%D8%A5%D9%84%D8%BA%D8%A7%D8%A1-%D8%A5%D8%B5%D9%84%D8%A7%D8%AD-%D8%A7%D9%84%D8%B7%D9%88%D8%B1-%D8%A7%D9%84%D8%AB%D8%A7%D9%86%D9%88%D9%8A-274529">الخبر</Ext></span></li>
        <li><b>التسجيل في بكالوريا 2027:</b> المترشحون الأحرار من 4 جانفي إلى 2 فيفري 2027، عبر البوابة الوطنية للخدمات الرقمية وحدها ودون ملف ورقي. والمتمدرسون من 15 فيفري إلى 7 مارس 2027، بمنشور خاص يصدر لاحقا. <span className="srcs"><Ext h="https://www.echoroukonline.com/%D8%A5%D8%AC%D8%B1%D8%A7%D8%A1-%D8%AC%D8%AF%D9%8A%D8%AF-%D9%8A%D8%AE%D8%B5-%D8%A7%D9%84%D8%A3%D8%AD%D8%B1%D8%A7%D8%B1-%D9%87%D8%B0%D9%87-%D9%85%D9%88%D8%A7%D8%B9%D9%8A%D8%AF-%D8%AA%D8%B3%D8%AC%D9%8A">الشروق</Ext></span></li>
        <li><b>موعد بكالوريا 2027:</b> لم نجد رزنامة رسمية منشورة. جرت دورة 2026 من 7 إلى 11 جوان. التاريخ في الصفحة الرئيسية تقديري{left > 0 && ` (بعد ${left} يوما)`}، وتستطيع تعديله.</li></ul><p className="muted">آخر مراجعة لهذه الأخبار: {NEWS}. المرجع دائما هو الموقع الرسمي أو إدارة مؤسستك.</p></section></div>
    <div><section className="pane"><h2>المواقع الرسمية</h2><ul className="offi">{[['https://www.onec.dz', 'الديوان الوطني للامتحانات والمسابقات', 'الرزنامة، التسجيل، المواضيع السابقة وإجاباتها'], ['https://bac.onec.dz', 'منصة البكالوريا', 'الاستدعاء والنتائج'], ['https://www.education.gov.dz', 'وزارة التربية الوطنية', 'القرارات والمناهج والتدرجات السنوية'], ['https://www.onefd.edu.dz', 'التعليم والتكوين عن بعد', 'دروس وفروض للمترشحين الأحرار']].map(([h, a, b]) => <li key={h}><Ext h={h}><Icon n="globe" /><span><b>{a}</b><small>{b}</small></span></Ext></li>)}</ul></section>
      <section className="pane"><h2>قبل يوم الامتحان</h2><ul className="has"><li>الاستدعاء وبطاقة التعريف وأقلام زرقاء ومسطرة وآلة حاسبة.</li><li>اقرأ التعليمات المكتوبة على استدعائك: هي التي تحدد ما يُسمح بإدخاله، ومنه نوع الحاسبة.</li><li>لا تأخذ هاتفك: في دورة 2026 طُلب من المترشحين تسليم كل أجهزة الاتصال عند دخول المركز. <span className="srcs"><Ext h="https://www.elbilad.net/national/%D8%A8%D9%83%D8%A7%D9%84%D9%88%D8%B1%D9%8A%D8%A7-2026-%D8%A8%D9%84%D8%A7%D8%BA-%D9%87%D8%A7%D9%85-%D8%A8%D8%B4%D8%A3%D9%86-%D9%85%D9%88%D8%B9%D8%AF-%D8%AF%D8%AE%D9%88%D9%84-%D8%A7%D9%84%D9%85%D8%AA%D8%B1%D8%B4%D8%AD%D9%8A%D9%86-%D8%A5%D9%84%D9%89-%D9%85%D8%B1%D8%A7%D9%83%D8%B2-%D8%A7%D9%84%D8%A7%D9%85%D8%AA%D8%AD%D8%A7%D9%86-144489">البلاد</Ext></span></li></ul></section></div></div>
}
