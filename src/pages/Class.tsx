import { useEffect, useState } from 'react'
import { STREAMS, UNITS, unit } from '../content/units'
import { SERVER, classes, say, useAccount, type Class, type Pupil } from '../lib/account'
import { levels, mins, plural } from '../lib/coach'
import { EXERCISES, LESSONS } from '../lib/content'
import { refTitle } from '../lib/file'
import { addDays, day } from '../lib/store'
import { Form, Icon, Rich } from '../ui/bits'
import { useSend } from './Account'
import { dm } from './Coach'

const num = (v: number) => String(+v.toFixed(1)).replace('.', ',')
const TOOLS = [['prep', 'book', 'حضّر درسا', 'مذكرة بالأهداف ومراحل الحصة والوقت، جاهزة للطباعة'], ['build', 'cube', 'أنشئ محاكاة', 'اختر الظاهرة، اضبط القيم، وأضف أسئلتك'], ['maker', 'text', 'اصنع فرضا أو اختبارا', 'فرض، اختبار فصلي أو بكالوريا تجريبية، مع شبكة التصحيح'], ['exam', 'clock', 'موضوع تجريبي', 'ثلاثة تمارين من 20 نقطة، جاهزة للعرض على القسم'], ['exercises', 'pen', 'التمارين المحلولة', 'بسلم التنقيط، مصنفة حسب الوحدة'], ['lab', 'lab', 'المخابر', 'اعرض الظاهرة ثلاثية الأبعاد في الدرس'], ['videos', 'play', 'ملفات PDF وفيديو', 'درس وملخص وتمارين كل وحدة، للطباعة'], ['coach/ask', 'coach', 'الأستاذ الذكي', 'مذكرة درس، سؤال جديد بسلمه، أو خطة معالجة'], ['search', 'search', 'البحث', 'أين يوجد كل قانون أو برهان أو تجربة'], ['tools/data', 'calc', 'معطيات وحاسبة', 'ثوابت، كتل مولية، وحدات، ومعلومات البكالوريا']]
export function ClassPage({ id }: { id?: string }) {
  const a = useAccount(), [cs, setCs] = useState<Class[]>(), [err, setErr] = useState(''), ok = a.user?.role === 'teacher'
  useEffect(() => { if (!ok) return; let on = true; classes().then((x) => on && setCs(x), (x) => on && setErr(say(x))); return () => { on = false } }, [ok])
  const c = cs?.find((x) => x.id === id) ?? cs?.[0]
  return <><header className="top"><h1>أقسامي</h1><p>{ok ? 'أعط رمز القسم لتلاميذك، ثم تابع دروسهم وعلاماتهم وأعطهم واجبات بموعد.' : 'أدوات التحضير مفتوحة لك من الآن.'}</p></header>
    {!ok ? <section className="pane narrow"><h2>متابعة التلاميذ</h2>{SERVER ? a.user ? <p>هذه الصفحة لحسابات الأساتذة. حسابك حساب تلميذ.</p> : <><p>أنشئ حساب أستاذ لتفتح أقساما وترى تقدم كل تلميذ.</p><a className="btn" href="#entry/new">حساب أستاذ</a></> : <p>الأقسام والواجبات وتقدم التلاميذ تحتاج خادما، وهي غير مفعّلة في هذه النسخة التجريبية.</p>}</section>
      : err ? <p className="aside bad">{err}</p> : !cs ? <p className="vwait">لحظة…</p> : <><div className="classbar"><div className="chips">{cs.map((x) => <a key={x.id} className={x === c ? 'on' : ''} aria-current={x === c ? 'page' : undefined} href={`#class/${x.id}`}>{x.name}</a>)}</div><NewClass on={setCs} first={!cs.length} /></div>{c && <One key={c.id} c={c} on={setCs} />}</>}
    <section className="tools"><h2>للتحضير</h2><div className="today">{TOOLS.map(([h, i, t, p]) => <a key={h} className="panel" href={`#${h}`}><Icon n={i} s={24} /><h3>{t}</h3><p>{p}</p></a>)}</div></section></>
}
type On = (c: Class[]) => void
function NewClass({ on, first }: { on: On; first: boolean }) {
  const [open, setOpen] = useState(first), [name, setName] = useState(''), f = useSend()
  if (!open) return <button className="btn ghost sm" onClick={() => setOpen(true)}><Icon n="plus" s={18} /> قسم جديد</button>
  return <Form className="pane form narrow" send={async () => { await f.send(async () => { on(await classes('POST', 'classes', { name })); setOpen(false); setName('') }) }}><h2>{first ? 'أنشئ قسمك الأول' : 'قسم جديد'}</h2><label className="fld"><span>اسم القسم</span><input required minLength={2} maxLength={40} value={name} onChange={(e) => setName(e.target.value)} placeholder="3 علوم تجريبية 1" /></label>{f.note}<div className="acts"><button className="btn sm" disabled={f.busy}>أنشئ</button>{!first && <button type="button" className="btn ghost sm" onClick={() => setOpen(false)}>تراجع</button>}</div></Form>
}
/** ما يحتاجه الأستاذ من تقدم تلميذ: دروسه، معدل علاماته، أضعف وحدة، وآخر نشاط */
export function digest(p: Pupil) {
  const lv = levels(p), done = lv.reduce((a, l) => a + l.lessons, 0), of = lv.reduce((a, l) => a + l.of, 0), ms = Object.values(p.marks), avg = ms.length ? (20 * ms.reduce((a, m) => a + m.m, 0)) / ms.length : undefined, weak = lv.filter((l) => l.tried > 0 || l.lessons > 0).sort((a, b) => a.v - b.v)[0]
  return { lv, done, of, n: ms.length, avg, weak, ago: p.at ? Math.max(0, Math.floor((Date.now() - p.at) / 864e5)) : undefined }
}
const ago = (d?: number) => (d === undefined ? 'لم يبدأ' : d === 0 ? 'اليوم' : d === 1 ? 'أمس' : `منذ ${plural(d, 'يوم', 'يومين', 'أيام')}`)
function One({ c, on }: { c: Class; on: On }) {
  const [sel, setSel] = useState<string>(), [cp, setCp] = useState(false), [del, setDel] = useState(false), f = useSend(), ps = (c.students ?? []).map((p) => ({ p, d: digest(p) })), one = ps.find((x) => x.p.id === sel), quiet = ps.filter((x) => (x.d.ago ?? 99) >= 7).length
  const did = (p: Pupil, ref: string) => (ref.startsWith('ex-') ? !!p.marks[ref.slice(3)] : !!p.done[ref.slice(7)])
  return <div className="coach wide"><div>
    <section className="pane joinc"><div><h2>رمز الانضمام</h2><b className="code" dir="ltr">{c.code}</b><p className="muted">يكتبه التلميذ في صفحة «حسابي» بعد إنشاء حسابه.</p></div><button className="btn ghost sm" onClick={() => navigator.clipboard?.writeText(c.code!).then(() => setCp(true), () => {})}><Icon n="copy" s={18} /> {cp ? 'نُسخ' : 'انسخ'}</button></section>
    <section className="pane"><h2>التلاميذ ({ps.length})</h2>{!ps.length ? <p>لم ينضم أحد بعد. أعط الرمز لتلاميذك.</p> : <>{quiet > 0 && <p className="muted">{plural(quiet, 'تلميذ', 'تلميذان', 'تلاميذ')} دون نشاط منذ أسبوع أو أكثر.</p>}<div className="scroll"><table className="pupils"><thead><tr><th>التلميذ</th><th>الدروس</th><th>التمارين</th><th>المعدل</th><th>أضعف وحدة</th><th>آخر نشاط</th></tr></thead><tbody>{ps.map(({ p, d }) => <tr key={p.id} className={p.id === sel ? 'on' : ''}><td><button className="lnk" aria-expanded={p.id === sel} onClick={() => setSel(p.id === sel ? undefined : p.id)}>{p.name}</button></td><td><bdi dir="ltr">{d.done} / {d.of}</bdi></td><td>{d.n}</td><td>{d.avg === undefined ? '-' : <bdi dir="ltr">{num(d.avg)} / 20</bdi>}</td><td>{d.weak ? unit(d.weak.n).short : '-'}</td><td>{ago(d.ago)}</td></tr>)}</tbody></table></div><p className="muted">العلامات يضعها التلميذ لنفسه بعد مقارنة ورقته بالحل.</p></>}</section>
    {one && <section className="pane"><h2>{one.p.name}</h2><p className="muted">{STREAMS[one.p.stream].name}</p><ul className="levels">{one.d.lv.map((l) => <li key={l.n}><span className="row1"><span>{unit(l.n).short}</span><i role="img" aria-label={`${Math.round(l.v * 100)} من 100`}><u style={{ width: `${l.v * 100}%` }} /></i><b dir="ltr">{Math.round(l.v * 100)}%</b></span><small>{l.lessons} من {l.of} دروس، تمارين بعلامة: {l.tried}</small></li>)}</ul>
      <h3>آخر التمارين</h3>{one.d.n ? <ul className="has">{Object.entries(one.p.marks).sort((a, b) => (a[1].d < b[1].d ? 1 : -1)).slice(0, 6).flatMap(([k, m]) => { const e = EXERCISES.find((x) => x.id === k); return e ? [<li key={k}>{e.title}: <bdi dir="ltr">{num(m.m * e.pts)} / {num(e.pts)}</bdi>{m.t ? ` في ${mins(m.t / 60)}` : ''}، يوم {dm(m.d)}</li>] : [] })}</ul> : <p>لم يصحح أي تمرين بعد.</p>}{one.p.exams.length > 0 && <p>مواضيع تجريبية: {one.p.exams.slice(-5).map((e) => `${num(e.m)}/20`).join('، ')}.</p>}
      <button className="lnk bad" disabled={f.busy} onClick={() => f.send(async () => { on(await classes('DELETE', `classes/${c.id}/members/${one.p.id}`)); setSel(undefined) })}>أخرج هذا التلميذ من القسم</button></section>}</div>
    <div><Give c={c} on={on} /><section className="pane"><h2>الواجبات</h2>{c.tasks.length ? <ul className="plan">{c.tasks.map((t) => <li key={t.id}><span className="crow"><span><b><a href={`#${t.ref}`}><Rich s={refTitle(t.ref) ?? t.ref} /></a></b><small>{t.due < day() ? 'انتهى' : 'قبل'} {dm(t.due)} · أنجزه {ps.filter((x) => did(x.p, t.ref)).length} من {ps.length}{t.note && ` · ${t.note}`}</small></span><button aria-label="احذف الواجب" onClick={() => f.send(async () => on(await classes('DELETE', `tasks/${t.id}`)))}><Icon n="trash" s={18} /></button></span></li>)}</ul> : <p>لا واجبات بعد.</p>}{f.note}</section>
      <section className="pane">{!del ? <button className="lnk bad" onClick={() => setDel(true)}>احذف هذا القسم</button> : <><p>يُحذف القسم وواجباته. حسابات التلاميذ وتقدمهم لا تتأثر.</p><div className="acts"><button className="btn sm danger" disabled={f.busy} onClick={() => f.send(async () => on(await classes('DELETE', `classes/${c.id}`)))}>احذف القسم</button><button className="btn ghost sm" onClick={() => setDel(false)}>تراجع</button></div></>}</section></div></div>
}
function Give({ c, on }: { c: Class; on: On }) {
  const [u, setU] = useState(1), [k, setK] = useState<'ex' | 'lesson'>('ex'), xs = (k === 'ex' ? EXERCISES : LESSONS).filter((x) => x.unit === u), [id, setId] = useState(''), [due, setDue] = useState(addDays(7)), [note, setNote] = useState(''), f = useSend(), cur = xs.some((x) => x.id === id) ? id : xs[0]?.id
  return <Form className="pane form" send={() => { f.send(async () => { on(await classes('POST', `classes/${c.id}/tasks`, { ref: `${k}-${cur}`, due, note })); setNote('') }) }}><h2>واجب جديد</h2><div className="seg" role="radiogroup" aria-label="نوع الواجب">{([['ex', 'تمرين'], ['lesson', 'درس']] as const).map(([v, l]) => <button type="button" key={v} role="radio" aria-checked={k === v} className={k === v ? 'on' : ''} onClick={() => setK(v)}>{l}</button>)}</div>
    <label className="fld"><span>الوحدة</span><select value={u} onChange={(e) => setU(+e.target.value)}>{UNITS.map((x) => <option key={x.n} value={x.n}>{x.short}</option>)}</select></label><label className="fld"><span>{k === 'ex' ? 'التمرين' : 'الدرس'}</span><select value={cur} onChange={(e) => setId(e.target.value)}>{xs.map((x) => <option key={x.id} value={x.id}>{x.title.replace(/\$/g, '')}</option>)}</select></label>
    <label className="fld"><span>آخر أجل</span><input type="date" required min={day()} value={due} onChange={(e) => setDue(e.target.value)} /></label><label className="fld"><span>ملاحظة (اختيارية)</span><input maxLength={160} value={note} onChange={(e) => setNote(e.target.value)} placeholder="حل بالوقت" /></label>{f.note}<div className="acts"><button className="btn sm" disabled={f.busy}>أعط الواجب</button><a className="btn ghost sm" href={`#${k}-${cur}`}>اعرضه</a></div></Form>
}
