import { useEffect, useMemo, useState } from 'react'
import { UNITS, unit } from '../content/units'
import { mins, plural } from '../lib/coach'
import { EXERCISES, LESSONS, forStream } from '../lib/content'
import { DUR, REFS, board, fit, plan, related, sections, tools, type Prep } from '../lib/prep'
import { get, set, useStore } from '../lib/store'
import { Blocks, Extra, Icon, Rich } from '../ui/bits'

const FRAMED = (() => { try { return self !== top } catch { return true } })()
export function PrepPage({ id }: { id?: string }) {
  const s = useStore(), l = LESSONS.find((x) => x.id === id)
  if (id && !l) return <p className="aside">هذا الدرس غير موجود. <a href="#prep">كل الدروس</a></p>
  if (l) return <Memo key={l.id} id={l.id} />
  const ls = forStream(LESSONS, s.stream)
  return <div><header className="top"><h1>حضّر درسك</h1><p>اختر الدرس: تجد مذكرة كاملة بالأهداف ومراحل الحصة والوقت، تعدلها كما تريد ثم تطبعها.</p></header>
    {UNITS.filter((u) => ls.some((x) => x.unit === u.n)).map((u) => <section key={u.n} className="tools"><h2><i className="dot" style={{ background: u.color }} /> {u.title}</h2><div className="pick">{ls.filter((x) => x.unit === u.n).map((x) => <a key={x.id} href={`#prep/${x.id}`}><b>{x.title}</b>{x.extra && <Extra />}<small>{s.preps?.[x.id] ? 'مذكرتك محفوظة' : plural(sections(x).length, 'قسم', 'قسمان', 'أقسام')}</small></a>)}</div></section>)}</div>
}
/** نص يعدله الأستاذ بالنقر عليه. كل سطر بند */
function Cell({ v, on, own, list, label }: { v: string; on: (v: string | undefined) => void; own: boolean; list?: boolean; label: string }) {
  const [t, setT] = useState<string | null>(null), done = () => { const n = t?.trim() ?? v; if (n !== v) on(n || undefined); setT(null) }
  if (t !== null) return <span className="cedit np"><textarea autoFocus aria-label={label} value={t} rows={Math.min(12, Math.max(2, t.split('\n').length + 1, Math.ceil(t.length / 38)))} onChange={(e) => setT(e.target.value)} onBlur={done} onKeyDown={(e) => { if (e.key === 'Escape') setT(null) }} /><small>سطر لكل بند. انقر خارج الخانة للحفظ.</small></span>
  const ls = v.split('\n').filter((x) => x.trim())
  return <div className="cell"><div>{list ? <ul>{ls.map((x, i) => <li key={i}><Rich s={x} /></li>)}</ul> : ls.map((x, i) => <p key={i}><Rich s={x} /></p>)}</div><span className="ctools np"><button aria-label={`عدّل: ${label}`} title="عدّل" onClick={() => setT(v)}><Icon n="pen" s={16} /></button>{own && <button aria-label={`أعد النص الأصلي: ${label}`} title="أعد النص الأصلي" onClick={() => on(undefined)}><Icon n="restart" s={16} /></button>}</span></div>
}
function Memo({ id }: { id: string }) {
  const s = useStore(), l = LESSONS.find((x) => x.id === id)!, r = REFS[id], pr: Prep = s.preps?.[id] ?? { min: 60, date: '', text: {} }, desk = s.desk ?? { school: '', teacher: '', cls: '' }
  const put = (p: Partial<Prep>) => set((o) => ({ preps: { ...o.preps, [id]: { ...(o.preps?.[id] ?? pr), ...p } } })), head = (p: Partial<typeof desk>) => set((o) => ({ desk: { ...(o.desk ?? desk), ...p } }))
  const all = useMemo(() => sections(l), [l]), rel = useMemo(() => related(l, s.stream), [l, s.stream]), mine = (s.sims ?? []).filter((x) => x.unit === l.unit), own = mine.find((x) => x.id === pr.sim)
  const pl = useMemo(() => plan(l, { min: pr.min, heads: pr.heads, ex: pr.ex, sim: own?.title }, s.stream), [l, pr.min, pr.heads, pr.ex, own?.title, s.stream]), on = pr.heads ?? pl.heads.map((h) => h.i), u = unit(l.unit)
  const home = pr.home === '' ? undefined : (EXERCISES.find((e) => e.id === pr.home) ?? rel.find((e) => e.id !== pl.app?.id))
  const txt = (k: string, d: string) => ({ v: pr.text[k] ?? d, own: pr.text[k] !== undefined, on: (v: string | undefined) => { const t = { ...(get().preps?.[id]?.text ?? pr.text) }; if (v === undefined) delete t[k]; else t[k] = v; put({ text: t }) } })
  const from = Math.max(-1, ...on.map((i) => all.findIndex((x) => x.i === i))) + 1, dirty = Object.keys(pr.text).length > 0, name = (e: { title: string }) => e.title.replace(/\$/g, '')
  useEffect(() => { const o = document.title; document.title = `مذكرة: ${name(l)}`; return () => { document.title = o } }, [l])
  return <div className="maker prep"><header className="top np"><p className="crumbs"><a href="#prep">حضّر درسك</a></p><h1>{l.title}</h1><p>هذه مذكرة مقترحة من محتوى الدرس. انقر على القلم لتعديل أي خانة، وعملك يُحفظ وحده.</p></header>
    <div className="mgrid"><section className="pane form np"><h2>الحصة</h2>
      <div className="fld"><span>المدة</span><div className="seg" role="radiogroup" aria-label="المدة">{DUR.map(([m, n]) => <button key={m} role="radio" aria-checked={pr.min === m} className={pr.min === m ? 'on' : ''} onClick={() => put({ min: m, heads: undefined })}>{n}</button>)}</div></div>
      <fieldset className="fld"><legend>أقسام هذه الحصة</legend><div className="cks one">{all.map((h) => <label key={h.i} className="ck"><input type="checkbox" checked={on.includes(h.i)} onChange={(e) => put({ heads: all.map((x) => x.i).filter((i) => (i === h.i ? e.target.checked : on.includes(i))) })} /> <span><Rich s={h.title} /></span></label>)}</div></fieldset>
      {pl.tight > 0 && <p className="bad">الأقسام كثيرة على هذه المدة: أقل من 5 دقائق للقسم. احذف {pl.tight === 1 ? 'قسما' : plural(pl.tight, 'قسم', 'قسمين', 'أقسام')} أو زد المدة.</p>}
      {pl.left.length > 0 && from < all.length && on.length > 0 && <button className="btn ghost sm" onClick={() => put({ heads: fit(l, pr.min, from) })}>انتقل إلى الحصة الموالية</button>}{pr.heads && <button className="btn ghost sm" onClick={() => put({ heads: undefined })}>التقسيم المقترح</button>}
      <label className="fld"><span>تمرين التطبيق</span><select value={pr.ex ?? pl.app?.id ?? ''} onChange={(e) => put({ ex: e.target.value })}><option value="">بلا تمرين</option>{rel.map((e) => <option key={e.id} value={e.id}>{name(e)}</option>)}</select></label>
      <label className="fld"><span>الواجب المنزلي</span><select value={pr.home ?? home?.id ?? ''} onChange={(e) => put({ home: e.target.value })}><option value="">بلا واجب</option>{rel.map((e) => <option key={e.id} value={e.id}>{name(e)}</option>)}</select></label>
      {mine.length > 0 && <label className="fld"><span>محاكاة من إنشائي</span><select value={own?.id ?? ''} onChange={(e) => put({ sim: e.target.value || undefined })}><option value="">لا</option>{mine.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</select></label>}
      <details><summary>رأس المذكرة</summary><div className="form"><label className="fld"><span>المؤسسة</span><input value={desk.school} maxLength={70} placeholder="ثانوية …" onChange={(e) => head({ school: e.target.value })} /></label><label className="fld"><span>الأستاذ</span><input value={desk.teacher} maxLength={70} onChange={(e) => head({ teacher: e.target.value })} /></label><div className="pair"><label className="fld"><span>القسم</span><input value={desk.cls} maxLength={40} placeholder="3 ع ت 1" onChange={(e) => head({ cls: e.target.value })} /></label><label className="fld"><span>التاريخ</span><input value={pr.date} maxLength={40} placeholder="12 جانفي 2027" onChange={(e) => put({ date: e.target.value })} /></label></div></div></details>
      <p className="plinks"><a href="#build"><Icon n="cube" s={17} /> أنشئ محاكاة</a><a href="#maker"><Icon n="text" s={17} /> اصنع فرضا</a>{l.sim && <a href={`#lab-${l.sim}`}><Icon n="lab" s={17} /> المختبر</a>}<a href={`#lesson-${l.id}`}><Icon n="book" s={17} /> ورقة الدرس</a></p></section>
      <div><div className="mbar np">{FRAMED ? <small>الطباعة لا تعمل داخل هذه المعاينة. افتح التطبيق في المتصفح.</small> : <button className="btn sm" onClick={() => print()}>اطبع أو احفظ PDF</button>}{dirty && <button className="mini-b" onClick={() => put({ text: {} })}>أعد كل النصوص الأصلية</button>}</div>
        <article className="prose exsheet print memo"><header><p><span>{desk.school || 'المؤسسة: ……………………'}</span><span>{desk.teacher ? `الأستاذ: ${desk.teacher}` : 'الأستاذ: ……………………'}</span></p><h1>مذكرة درس: <Rich s={l.title} /></h1><p><span>القسم: {desk.cls || '……………'}</span><span>{pr.date || 'التاريخ: ……………'}</span><span>المدة: {DUR.find(([m]) => m === pr.min)?.[1]}</span></p></header>
          <p className="munit"><b>الوحدة {u.n}:</b> {u.title}</p>
          <section><h2>الأهداف</h2><p className="muted">في نهاية الدرس يكون التلميذ قادرا على أن:</p><Cell label="الأهداف" list {...txt('goals', r.goals.join('\n'))} /></section>
          <div className="two"><section><h2>المكتسبات القبلية</h2><Cell label="المكتسبات القبلية" list {...txt('prior', r.prior.join('\n'))} /></section><section><h2>الوسائل</h2><Cell label="الوسائل" list {...txt('tools', tools(l, own?.title).join('\n'))} /></section></div>
          <section><h2>سؤال الانطلاق</h2><Cell label="سؤال الانطلاق" {...txt('ask', r.ask)} /><div className="exp"><b>الجواب المنتظر</b><Cell label="الجواب المنتظر" {...txt('ans', r.ans)} /></div></section>
          <section><h2>سير الحصة</h2><table className="mflow"><thead><tr><th>المرحلة</th><th>نشاط الأستاذ</th><th>نشاط التلميذ</th></tr></thead><tbody>{pl.phases.map((x) => <tr key={x.key}><th scope="row"><span><Rich s={x.name} /></span><small>{mins(x.min)}</small></th><td><Cell label={`نشاط الأستاذ في ${x.name}`} list {...txt(`${x.key}.t`, x.teacher.join('\n'))} /></td><td><Cell label={`نشاط التلميذ في ${x.name}`} list {...txt(`${x.key}.p`, x.pupil.join('\n'))} /></td></tr>)}</tbody></table></section>
          <section><h2>ما يبقى على السبورة</h2>{pl.heads.map((h) => <div key={h.i} className="brd"><h3><Rich s={h.title} /></h3><Blocks bs={board(h)} /></div>)}</section>
          <section><h2>أسئلة التقويم</h2><ol className="mq">{pl.quiz.map((x, i) => <li key={i}><p><Rich s={x.q} /></p><div className="sol"><Rich s={x.right} /></div></li>)}</ol></section>
          {(pl.app || home) && <section><h2>التمارين</h2><ul>{pl.app && <li>في القسم: <a href={`#ex-${pl.app.id}`}><Rich s={pl.app.title} /></a></li>}{home && <li>في المنزل: <a href={`#ex-${home.id}`}><Rich s={home.title} /></a></li>}</ul></section>}
          <section><h2>ملاحظات بعد الحصة</h2>{pr.text.notes ? <Cell label="الملاحظات" {...txt('notes', '')} /> : <><div className="dots" aria-hidden="true"><i /><i /></div><button className="mini-b np" onClick={() => txt('notes', '').on('ملاحظتي:')}>اكتب ملاحظة</button></>}</section>
          <footer><span>مذكرة مقترحة من تطبيق «المسار الصحيح»</span><span>طابقها مع التدرج السنوي الرسمي</span></footer></article></div></div></div>
}
