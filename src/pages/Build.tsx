import { useEffect, useMemo, useRef, useState } from 'react'
import { UNITS, unit } from '../content/units'
import { plural } from '../lib/coach'
import { full } from '../lib/format'
import { CAP, TEMPLATES, TU, blank, check, defOf, fromLab, layersOf, newId, opens, pack, right, startOf, unpack, type Own, type OwnParam, type OwnQ } from '../lib/own'
import { go } from '../lib/route'
import { get, set, useStore } from '../lib/store'
import { SIMS, sim } from '../sims/defs'
import type { SimDef } from '../sims/types'
import { Charts, Field, Readouts, Stage, Toolbar, useSim } from '../ui/Lab'
import { Form, Icon, Rich, Sym } from '../ui/bits'

const FRAMED = (() => { try { return self !== top } catch { return true } })()
const save = (o: Own) => set((s) => ({ sims: (s.sims ?? []).map((x) => (x.id === o.id ? { ...o, at: Date.now() } : x)) }))
const create = (t: Omit<Own, 'id' | 'at'>) => { const o: Own = { ...structuredClone(t), id: newId(), at: Date.now() }; set((s) => ({ sims: [o, ...(s.sims ?? [])] })); go(`build/${o.id}`) }
/** ما يغير بناء المشهد. القيم والطبقات والأسئلة لا تعيد بناءه */
const shape = (o: Own) => JSON.stringify([o.kind, o.lab, o.unit, o.kind === 'lab' ? 0 : [o.ps.map((p) => [p.k, p.n, p.u, p.min, p.max]), o.T, o.tu, o.lu, o.pos, o.ys]])

/** المحاكاة نفسها: يراها الأستاذ وهو يبني، ويستعملها التلميذ */
function Live({ o, d }: { o: Own; d: SimDef }) {
  const s = useSim(d, startOf(o)), start = JSON.stringify(startOf(o)), show = JSON.stringify(layersOf(o, d)), locked = d.params.filter((x) => !opens(o, x.key) && (!x.show || x.show(s.p)))
  useEffect(() => { s.change(JSON.parse(start)) }, [start]) // eslint-disable-line
  useEffect(() => { s.setL(JSON.parse(show)) }, [show]) // eslint-disable-line
  const free = d.params.filter((x) => opens(o, x.key) && (!x.show || x.show(s.p)))
  return <div className="simrun"><div className="lbox"><Stage s={s} /><Toolbar s={s} full /></div>
    <div className="lside"><section className="pane"><h2>المقادير {free.length > 0 && <button className="mini-b" onClick={() => s.change(startOf(o))}>القيم الأولى</button>}</h2>{free.map((x) => <Field key={x.key} d={x} v={s.p[x.key]} set={(v) => s.change({ [x.key]: v })} />)}
      {locked.length > 0 && <dl className="fixed">{locked.map((x) => <div key={x.key}><dt>{x.label}</dt><dd>{x.options ? x.options[s.p[x.key]] : <bdi dir="ltr">{x.sym && <><Sym s={x.sym} /> = </>}{full(s.p[x.key])} {x.unit}</bdi>}</dd></div>)}</dl>}</section>
      {o.reads && <section className="pane"><h2>القراءات</h2><Readouts s={s} /></section>}</div>
    {o.charts && <section className="pane lchart"><Charts s={s} /></section>}</div>
}
/** سؤال: جواب عددي يصححه التطبيق، أو جواب يكشفه التلميذ بعد أن يحاول */
function Ask({ x, i }: { x: OwnQ; i: number }) {
  const [v, setV] = useState(''), [st, setSt] = useState<'' | 'ok' | 'no'>(''), [open, setOpen] = useState(false)
  return <li><p className="q"><b>{i + 1}.</b> <Rich s={x.q} /></p>
    {x.v !== undefined && <Form className="aline" send={() => setSt(right(x, v) ? 'ok' : 'no')}><span className="inp" dir="ltr"><input inputMode="decimal" aria-label={`جواب السؤال ${i + 1}`} value={v} onChange={(e) => { setV(e.target.value); setSt('') }} />{x.u && <i>{x.u}</i>}</span><button className="btn sm" disabled={!v.trim()}>تحقق</button><span role="status" className={st === 'ok' ? 'good' : 'bad'}>{st === 'ok' ? 'جواب صحيح' : st === 'no' ? 'ليس بعد. راجع الحساب والوحدة.' : ''}</span></Form>}
    {x.a && (open || st === 'ok' ? <div className="sol"><Rich s={x.a} /></div> : <button className="mini-b" onClick={() => setOpen(true)}>أظهر الجواب</button>)}</li>
}
const Questions = ({ qs }: { qs: OwnQ[] }) => (qs.length ? <section className="pane asks"><h2>الأسئلة</h2><ol>{qs.map((x, i) => <Ask key={i + x.q} x={x} i={i} />)}</ol></section> : null)

/** صفحة التلميذ: برابط يحمل المحاكاة كلها، أو من محاكيات هذا الجهاز */
export function SimPage({ code }: { code: string }) {
  const s = useStore(), o = useMemo(() => (code ? (s.sims?.find((x) => x.id === code) ?? unpack(code)) : null), [code, s.sims]), key = o ? shape(o) : '', d = useMemo(() => (o ? defOf(o) : null), [key]) // eslint-disable-line
  useEffect(() => { if (!o) return; const t = document.title; document.title = `${o.title}، المسار الصحيح`; return () => { document.title = t } }, [o])
  if (!o || !d) return <div className="narrow"><header className="top"><h1>افتح محاكاة أستاذك</h1><p>{code ? 'هذا الرمز غير كامل أو تالف. اطلب من أستاذك إرساله من جديد، والصقه كاملا.' : 'الصق الرابط أو الرمز الذي أرسله أستاذك.'}</p></header><Paste /></div>
  const mine = s.sims?.some((x) => x.id === code)
  return <div className="simpage"><header className="top"><h1>{o.title}</h1>{o.text && <p><Rich s={o.text} /></p>}{mine && <p className="np"><a className="btn ghost sm" href={`#build/${o.id}`}><Icon n="pen" s={17} /> عدّل المحاكاة</a></p>}</header>
    <Live key={key} o={o} d={d} /><Questions qs={o.qs} /></div>
}
function Paste() {
  const [v, setV] = useState(''), [bad, setBad] = useState(false)
  return <Form className="pane form" send={() => { const o = unpack(v); if (o) go('sim/' + v.trim().replace(/^.*#sim\//, '')); else setBad(true) }}><label className="fld"><span>الرابط أو الرمز</span><input dir="ltr" value={v} onChange={(e) => { setV(e.target.value); setBad(false) }} /></label>{bad && <p className="bad" role="alert">لم نجد محاكاة في هذا النص. الصق الرابط كاملا.</p>}<button className="btn" disabled={!v.trim()}>افتح المحاكاة</button></Form>
}

export function BuildPage({ id, sub }: { id?: string; sub?: string }) {
  const s = useStore(), o = s.sims?.find((x) => x.id === id)
  if (id && !o) return <p className="aside">هذه المحاكاة غير موجودة في هذا الجهاز. <a href="#build">كل محاكياتي</a></p>
  if (o && sub === 'print') return <Sheet o={o} />
  if (o) return <Editor key={o.id} o={o} />
  const mine = s.sims ?? [], fullUp = mine.length >= CAP
  return <div><header className="top"><h1>أنشئ محاكاة</h1><p>اختر ظاهرة، اضبط قيمها، وأضف أسئلتك. التطبيق يرسمها بثلاثة أبعاد، ويحسب القراءات، ويرسم المنحنيات.</p></header>
    {mine.length > 0 && <section className="tools"><h2>محاكياتي</h2><ul className="rows bl">{mine.map((x) => <li key={x.id}><i className="dot" style={{ background: unit(x.unit).color }} /><a className="bt" href={`#build/${x.id}`}><b>{x.title || 'بلا عنوان'}</b><small>{x.kind === 'lab' ? `من مختبر ${sim(x.lab ?? '')?.title ?? ''}` : 'من معادلاتي'}، {x.qs.length ? `${plural(x.qs.length, 'سؤال', 'سؤالان', 'أسئلة')}` : 'بلا أسئلة'}</small></a><a className="btn ghost sm" href={`#sim/${x.id}`}>كما يراها التلميذ</a></li>)}</ul></section>}
    {fullUp && <p className="aside">وصلت إلى {CAP} محاكاة. احذف واحدة قديمة لتنشئ أخرى.</p>}
    <section className="tools"><h2>من مختبر جاهز</h2><p className="muted">الأسرع: تختار المختبر، تثبت القيم التي تريدها، وتحدد ما يغيره التلميذ.</p><div className="pick">{SIMS.map((d) => <button key={d.id} disabled={fullUp} onClick={() => create(fromLab(d))}><i className="dot" style={{ background: unit(d.unit).color }} /><b>{d.title}</b><small>{unit(d.unit).short}</small></button>)}</div></section>
    <section className="tools"><h2>من معادلاتك</h2><p className="muted">تكتب المعادلات الزمنية كما في الكراس، والجسم يتحرك بها. ابدأ من مثال يعمل وغيّره.</p><div className="pick">{TEMPLATES.map((t) => <button key={t.key} disabled={fullUp} onClick={() => create(t.own)}><i className="dot" style={{ background: unit(t.own.unit).color }} /><b>{t.name}</b><small>{t.hint}</small></button>)}
      <button disabled={fullUp} onClick={() => create(blank('move'))}><Icon n="plus" s={18} /><b>حركة جديدة</b><small>من الصفر</small></button><button disabled={fullUp} onClick={() => create(blank('vals'))}><Icon n="plus" s={18} /><b>مقادير جديدة</b><small>من الصفر</small></button></div></section>
    <section className="tools narrow"><h2>لديك رابط من زميل؟</h2><Paste /></section></div>
}
/** خانة عددية تقبل الفاصلة وتترك الكاتب يكمل */
function Num({ v, on, label }: { v: number | undefined; on: (v: number | undefined) => void; label: string }) {
  const [t, setT] = useState<string | null>(null)
  return <input dir="ltr" inputMode="decimal" aria-label={label} value={t ?? (v === undefined ? '' : full(v))} onChange={(e) => { setT(e.target.value); const x = parseFloat(e.target.value.replace(',', '.').replace('−', '-')); if (Number.isFinite(x)) on(x); else if (!e.target.value.trim()) on(undefined) }} onBlur={() => setT(null)} />
}
const UNITSL = ['m', 'cm', 's', 'ms', 'min', 'm/s', 'm/s²', 'kg', 'g', 'N', 'N/m', 'J', '°', 'V', 'A', 'mA', 'Ω', 'kΩ', 'F', 'µF', 'H', 'mol', 'mol/L', 'Bq', '°C']
function Editor({ o }: { o: Own }) {
  const put = (p: Partial<Own>) => save({ ...get().sims!.find((x) => x.id === o.id)!, ...p }), { bad } = useMemo(() => check(o), [o]), err = (w: string) => bad.find((b) => b.where === w)?.msg
  const [live, setLive] = useState(o), ok = !bad.length, last = useRef(o); last.current = o
  // المشهد ينتظر نصف ثانية بعد آخر حرف، ويبقى على آخر نسخة سليمة
  useEffect(() => { if (!ok) return; if (shape(o) === shape(live)) { setLive(o); return } const t = setTimeout(() => setLive(last.current), 500); return () => clearTimeout(t) }, [o, ok]) // eslint-disable-line
  const key = shape(live), d = useMemo(() => defOf(live), [key]) // eslint-disable-line
  const [copied, setCopied] = useState(''), [sure, setSure] = useState(false), base = o.kind === 'lab' ? sim(o.lab ?? '') : undefined
  const pp = (i: number, p: Partial<OwnParam>) => put({ ps: o.ps.map((x, j) => (j === i ? { ...x, ...p } : x)) }), qq = (i: number, p: Partial<OwnQ>) => put({ qs: o.qs.map((x, j) => (j === i ? { ...x, ...p } : x)) })
  const code = () => pack(o), link = () => `${location.href.split('#')[0]}#sim/${code()}`
  const copy = async (t: string, m: string) => { try { await navigator.clipboard.writeText(t); setCopied(m) } catch { setCopied('تعذر النسخ التلقائي. انسخ النص من الخانة.') } }
  const Bad = ({ w }: { w: string }) => (err(w) ? <small className="bad" role="alert">{err(w)}</small> : null)
  return <div className="build"><header className="top np"><p className="crumbs"><a href="#build">محاكياتي</a></p><h1>{o.title || 'بلا عنوان'}</h1></header>
    <datalist id="ul">{UNITSL.map((u) => <option key={u} value={u} />)}</datalist>
    <div className="bgrid"><div className="bform">
      <section className="pane form"><h2>التعريف</h2><label className="fld"><span>العنوان</span><input value={o.title} maxLength={90} onChange={(e) => put({ title: e.target.value })} /><Bad w="title" /></label>
        <label className="fld"><span>تعليمة للتلميذ</span><textarea rows={2} maxLength={900} value={o.text} onChange={(e) => put({ text: e.target.value })} /></label></section>
      {base ? <section className="pane form"><h2>القيم</h2><p className="muted">اضبط القيم الابتدائية، وعلّم ما يستطيع التلميذ تغييره.</p>
        {base.params.filter((x) => !x.show || x.show(o.start!)).map((x) => <div key={x.key} className="openrow"><Field d={x} v={o.start![x.key]} set={(v) => put({ start: { ...get().sims!.find((z) => z.id === o.id)!.start, [x.key]: v } })} /><label className="ck"><input type="checkbox" checked={opens(o, x.key)} onChange={(e) => put({ open: e.target.checked ? [...(o.open ?? []), x.key] : (o.open ?? []).filter((k) => k !== x.key) })} /> يغيّره التلميذ</label></div>)}</section>
        : <><section className="pane form"><h2>المقادير</h2>{o.ps.map((x, i) => <fieldset key={i} className="prow"><legend className="vh">مقدار {i + 1}</legend>
          <label className="w1"><small>الرمز</small><input dir="ltr" value={x.k} maxLength={5} onChange={(e) => pp(i, { k: e.target.value.trim() })} /></label><label className="w3"><small>الاسم</small><input value={x.n} maxLength={40} onChange={(e) => pp(i, { n: e.target.value })} /></label><label className="w2"><small>الوحدة</small><input dir="ltr" list="ul" value={x.u} maxLength={12} onChange={(e) => pp(i, { u: e.target.value })} /></label>
          <label><small>أدنى</small><Num label={`أدنى قيمة لـ ${x.k}`} v={x.min} on={(v) => v !== undefined && pp(i, { min: v })} /></label><label><small>أقصى</small><Num label={`أقصى قيمة لـ ${x.k}`} v={x.max} on={(v) => v !== undefined && pp(i, { max: v })} /></label><label><small>القيمة</small><Num label={`قيمة ${x.k}`} v={x.def} on={(v) => v !== undefined && pp(i, { def: v })} /></label>
          <div className="pfoot"><label className="ck"><input type="checkbox" checked={x.open} onChange={(e) => pp(i, { open: e.target.checked })} /> يغيّره التلميذ</label><button className="tool" aria-label={`احذف المقدار ${x.k}`} title="احذف" onClick={() => put({ ps: o.ps.filter((_, j) => j !== i) })}><Icon n="trash" s={18} /></button></div><Bad w={`p${i}`} /></fieldset>)}
          {o.ps.length < 8 && <button className="btn ghost sm" onClick={() => put({ ps: [...o.ps, { k: 'abcdhkmnpq'.split('').find((c) => !o.ps.some((x) => x.k === c)) ?? 'z', n: '', u: '', min: 0, max: 10, def: 1, open: true }] })}><Icon n="plus" s={17} /> مقدار</button>}</section>
        <section className="pane form"><h2>المعادلات</h2><p className="muted">مثال: <code dir="ltr">v0*sin(a)*t - g*t^2/2</code>. المتاح: <bdi dir="ltr">sin cos tan exp ln log sqrt abs min max pi</bdi>، والزمن <bdi dir="ltr">t</bdi>. الزاوية التي وحدتها ° تُحوَّل وحدها.</p>
          {o.kind === 'move' ? <>{(['x', 'y', 'z'] as const).map((a, i) => <label key={a} className="eq"><span dir="ltr">{a}(t) =</span><input dir="ltr" spellCheck={false} autoCapitalize="off" value={o.pos[i]} maxLength={300} placeholder={i === 0 ? 'أفقي' : i === 1 ? 'شاقولي' : 'عمق'} onChange={(e) => put({ pos: o.pos.map((p, j) => (j === i ? e.target.value : p)) as Own['pos'] })} /><Bad w={`pos${i}`} /></label>)}<label className="fld"><span>وحدة الطول</span><input dir="ltr" list="ul" value={o.lu} maxLength={12} onChange={(e) => put({ lu: e.target.value })} /></label></>
            : <>{o.ys.map((y, i) => { const yy = (p: Partial<typeof y>) => put({ ys: o.ys.map((z, j) => (j === i ? { ...z, ...p } : z)) }); return <fieldset key={i} className="yrow"><legend className="vh">مقدار متغير {i + 1}</legend><label className="w1"><small>الرمز</small><input dir="ltr" value={y.s} maxLength={6} onChange={(e) => yy({ s: e.target.value })} /></label><label><small>الاسم</small><input value={y.n} maxLength={40} onChange={(e) => yy({ n: e.target.value })} /></label><label className="w1"><small>الوحدة</small><input dir="ltr" list="ul" value={y.u} maxLength={12} onChange={(e) => yy({ u: e.target.value })} /></label><button className="tool" aria-label={`احذف ${y.s}`} title="احذف" onClick={() => put({ ys: o.ys.filter((_, j) => j !== i) })}><Icon n="trash" s={18} /></button><label className="eq"><span dir="ltr">{y.s || 'y'}(t) =</span><input dir="ltr" spellCheck={false} autoCapitalize="off" value={y.e} maxLength={300} onChange={(e) => yy({ e: e.target.value })} /><Bad w={`y${i}`} /></label></fieldset> })}<Bad w="ys" />{o.ys.length < 3 && <button className="btn ghost sm" onClick={() => put({ ys: [...o.ys, { s: 'xyzuvw'.split('').find((c) => !o.ys.some((y) => y.s === c)) ?? 'y', n: '', u: o.ys[0]?.u ?? '', e: 't' }] })}><Icon n="plus" s={17} /> مقدار متغير</button>}</>}
          <div className="pair"><label className="eq col"><small>مدة المحاكاة</small><input dir="ltr" spellCheck={false} autoCapitalize="off" value={o.T} maxLength={300} onChange={(e) => put({ T: e.target.value })} /><Bad w="T" /></label><label className="eq col"><small>وحدة الزمن</small><select value={o.tu} onChange={(e) => put({ tu: e.target.value })}>{TU.map((u) => <option key={u} value={u}>{u === 'jour' ? 'يوم (jour)' : u === 'an' ? 'سنة (an)' : u}</option>)}</select></label></div>
          <label className="fld"><span>الوحدة الدراسية</span><select value={o.unit} onChange={(e) => put({ unit: +e.target.value })}>{UNITS.map((u) => <option key={u.n} value={u.n}>{u.n}. {u.short}</option>)}</select></label></section></>}
      <section className="pane form"><h2>ما يظهر</h2><div className="cks">{d?.layers.map((l) => { const L = layersOf(o, d); return <label key={l.key} className="ck"><input type="checkbox" checked={L[l.key]} onChange={(e) => put({ show: d.layers.map((x) => x.key).filter((k) => (k === l.key ? e.target.checked : L[k])) })} /> {l.label}</label> })}<label className="ck"><input type="checkbox" checked={o.reads} onChange={(e) => put({ reads: e.target.checked })} /> القراءات</label><label className="ck"><input type="checkbox" checked={o.charts} onChange={(e) => put({ charts: e.target.checked })} /> المنحنيات</label></div></section>
      <section className="pane form"><h2>الأسئلة</h2>{o.qs.map((x, i) => <fieldset key={i} className="qrow"><legend>السؤال {i + 1}</legend><textarea rows={2} maxLength={500} aria-label={`نص السؤال ${i + 1}`} placeholder="ماذا يحدث للمدى عندما تضاعف السرعة؟" value={x.q} onChange={(e) => qq(i, { q: e.target.value })} /><label><small>الجواب المشروح</small><textarea rows={2} maxLength={700} value={x.a} onChange={(e) => qq(i, { a: e.target.value })} /></label>
        <div className="qn"><label><small>جواب عددي (اختياري)</small><Num label={`الجواب العددي للسؤال ${i + 1}`} v={x.v} on={(v) => qq(i, { v })} /></label><label><small>وحدته</small><input dir="ltr" list="ul" maxLength={12} value={x.u ?? ''} onChange={(e) => qq(i, { u: e.target.value })} /></label><button className="tool" aria-label={`احذف السؤال ${i + 1}`} title="احذف" onClick={() => put({ qs: o.qs.filter((_, j) => j !== i) })}><Icon n="trash" s={18} /></button></div></fieldset>)}
        {o.qs.length < 12 && <button className="btn ghost sm" onClick={() => put({ qs: [...o.qs, { q: '', a: '' }] })}><Icon n="plus" s={17} /> سؤال</button>}<p className="muted">الجواب العددي يصححه التطبيق ويقبل فرق 2%. اكتب الصيغ بين علامتي <bdi dir="ltr">$ … $</bdi>.</p></section>
    </div>
    <div className="bview"><div className="bshare pane"><a className="btn sm" href={`#sim/${o.id}`} aria-disabled={!ok}><Icon n="eye" s={17} /> كما يراها التلميذ</a>{FRAMED ? <button className="btn ghost sm" disabled={!ok} onClick={() => copy(code(), 'نُسخ الرمز. يلصقه التلميذ في صفحة «افتح محاكاة أستاذك».')}><Icon n="copy" s={17} /> انسخ الرمز</button> : <button className="btn ghost sm" disabled={!ok} onClick={() => copy(link(), 'نُسخ الرابط. أرسله إلى تلاميذك.')}><Icon n="copy" s={17} /> انسخ رابط التلاميذ</button>}
        <a className="btn ghost sm" href={`#build/${o.id}/print`}><Icon n="text" s={17} /> ورقة الأسئلة</a><button className="btn ghost sm" onClick={() => create({ ...o, title: `${o.title} (نسخة)` })}>كرّر</button>{sure ? <button className="btn sm danger" onClick={() => { set((s) => ({ sims: (s.sims ?? []).filter((x) => x.id !== o.id) })); go('build') }}>احذف نهائيا</button> : <button className="btn ghost sm" onClick={() => setSure(true)}><Icon n="trash" s={17} /> احذف</button>}
        <p role="status" className={copied.startsWith('نُسخ') ? 'good' : 'bad'}>{copied}</p>{copied.startsWith('تعذر') && <input className="codebox" dir="ltr" readOnly value={FRAMED ? code() : link()} onFocus={(e) => e.target.select()} aria-label="النص للنسخ" />}
        {!ok && <p className="bad">أصلح الخانة المشار إليها ليتحدث المشهد. يظهر الآن آخر شكل سليم.</p>}<p className="muted">المحاكاة كلها داخل الرابط، وفيها الأجوبة أيضا: لا تستعملها لاختبار بعلامة.</p></div>
      {d ? <Live key={key} o={live} d={d} /> : <p className="aside">أكمل المعادلات ليظهر المشهد.</p>}</div></div></div>
}
/** ورقة مطبوعة ترافق المحاكاة */
function Sheet({ o }: { o: Own }) {
  const d = defOf(o), [key, setKey] = useState(false), v = startOf(o)
  return <div className="maker narrow2"><header className="top np"><p className="crumbs"><a href={`#build/${o.id}`}>{o.title}</a></p><h1>ورقة الأسئلة</h1></header>
    <div className="mbar np"><div className="seg" role="radiogroup" aria-label="ما يظهر">{([[false, 'ورقة التلميذ'], [true, 'مع الأجوبة']] as const).map(([k, l]) => <button key={l} role="radio" aria-checked={key === k} className={key === k ? 'on' : ''} onClick={() => setKey(k)}>{l}</button>)}</div>{FRAMED ? <small>الطباعة لا تعمل داخل هذه المعاينة. افتح التطبيق في المتصفح.</small> : <button className="btn sm" onClick={() => print()}>اطبع أو احفظ PDF</button>}</div>
    <article className="prose exsheet print"><header><p><span>الاسم واللقب: ………………………………</span><span>القسم: ……………</span></p><h1>{o.title}</h1></header>{o.text && <p><Rich s={o.text} /></p>}
      {d && <><h2>القيم الأولى</h2><div className="scroll"><table><thead><tr><th>المقدار</th><th>القيمة</th><th>تغيّره؟</th></tr></thead><tbody>{d.params.filter((x) => !x.show || x.show(v)).map((x) => <tr key={x.key}><td>{x.label} {x.sym && <Sym s={x.sym} />}</td><td>{x.options ? x.options[v[x.key]] : <bdi dir="ltr">{full(v[x.key])} {x.unit}</bdi>}</td><td>{opens(o, x.key) ? 'نعم' : 'ثابت'}</td></tr>)}</tbody></table></div></>}
      <h2>الأسئلة</h2>{o.qs.length ? <ol className="mq">{o.qs.map((x, i) => <li key={i}><p><Rich s={x.q} /></p>{key ? <div className="sol"><Rich s={x.a || (x.v !== undefined ? `${full(x.v)} ${x.u ?? ''}` : 'لم يُكتب جواب.')} /></div> : <div className="dots" aria-hidden="true"><i /><i /><i /></div>}</li>)}</ol> : <p>لم تُكتب أسئلة بعد.</p>}
      <footer><span>بالتوفيق</span><span>محاكاة من تطبيق «المسار الصحيح»</span></footer></article></div>
}
