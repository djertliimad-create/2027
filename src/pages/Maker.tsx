import { useEffect, useMemo, useRef, useState } from 'react'
import { STREAMS, UNITS, unit, type Stream } from '../content/units'
import { mins } from '../lib/coach'
import { EXERCISES, type Block, type Exercise } from '../lib/content'
import { useOpen } from '../lib/free'
import { KINDS, LAB, LEVEL, TIMES, compose, length, levelIn, partial, planOf, pool, solve, spec, swap, work, type Graded, type Item, type Kind, type Want } from '../lib/maker'
import { blank, copyOf, isMine } from '../lib/mine'
import { TERM, audit, autoTitle, byHand, fix, gradeAll, newPaper, sum, titleOf, yearOf, summary, type Paper } from '../lib/paper'
import { go } from '../lib/route'
import { set, useStore } from '../lib/store'
import { Blocks, Icon, Rich } from '../ui/bits'
import { FreeBar, LockCard } from '../ui/Gate'
import { back } from './MakerEdit'

const FRAMED = (() => { try { return self !== top } catch { return true } })()
const ORD = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس'], q = (v: number) => String(+v.toFixed(2)).replace('.', ','), pts = (v: number) => (v === 1 ? 'نقطة واحدة' : v === 2 ? 'نقطتان' : `${q(v)} ${v > 10 || v < 3 ? 'نقطة' : 'نقاط'}`)
const LEVELS = ['منوع', 'سهل', 'متوسط', 'صعب'], dur = (m: number) => `${Math.floor(m / 60)} سا${m % 60 ? ` و${m % 60} د` : ''}`
const VIEWS = [['paper', 'ورقة التلميذ'], ['key', 'الإجابة والسلم'], ['check', 'المراجعة']] as const
type View = (typeof VIEWS)[number][0]
/** الأقسام الكبرى تظهر حين تكون الورقة كاملة الهيكلة */
const parts = (p: Paper, gs: Graded[]) => { const plan = planOf(p.w); return plan && plan.length === gs.length }
const name = (p: Paper, gs: Graded[], i: number) => (parts(p, gs) && i === gs.length - 1 ? 'التمرين التجريبي' : `التمرين ${ORD[i]}`)

export function MakerPage() {
  const s = useStore(), p = useMemo(() => (s.sheet ? fix(s.sheet, s.stream) : newPaper(s.stream, { school: s.desk?.school ?? '', cls: s.desk?.cls ?? '' })), [s.sheet]), { w, subj } = p // eslint-disable-line
  const [view, setView] = useState<View>('paper'), sheet = useRef<HTMLDivElement>(null), [seen, setSeen] = useState<string[]>([]), [add, setAdd] = useState<number>(), [ed, setEd] = useState('')
  const put = (x: Partial<Paper>) => set((o) => { const n = { ...p, ...x, at: Date.now() }; return { sheet: n, ...(o.papers?.some((y) => y.id === p.id) && { papers: o.papers.map((y) => (y.id === p.id ? n : y)) }) } })
  const want = (x: Partial<Want>) => put({ w: { ...w, ...x } }), items = (k: number, xs: Item[]) => put({ subj: subj.map((y, i) => (i === k ? xs : y)), ok: [] })
  const all = gradeAll(p), full = all.some((g) => g.length), us = UNITS.filter((u) => u.streams.includes(w.stream)), plan = planOf(w), kept = s.papers?.some((x) => x.id === p.id), title = titleOf(p), ids = subj.flat().map((x) => x.id)
  useEffect(() => { const o = document.title; document.title = `${title}، العلوم الفيزيائية${view === 'key' ? '، الإجابة' : view === 'check' ? '، جدول المواصفات' : ''}`; return () => { document.title = o } }, [title, view])
  const make = () => { const n = compose(w, seen); setSeen([...seen, ...n.flat()].slice(-24)); setAdd(undefined); setEd(''); const x = { subj: n.map((y) => y.map((id) => ({ id }))), ok: [] }; if (kept) set({ sheet: { ...newPaper(w.stream, { ...p, ...x }), id: newPaper(w.stream).id } }); else put(x); down() }
  /** على الهاتف تظهر الورقة تحت الاستمارة: ننزل إليها */
  const down = () => { if (innerWidth <= 1080) requestAnimationFrame(() => sheet.current?.scrollIntoView({ block: 'start' })) }
  /** لا تضيع الورقة الحالية عند فتح غيرها */
  const store = (x: Paper) => set((o) => ({ papers: [x, ...(o.papers ?? []).filter((y) => y.id !== x.id)].slice(0, 40) })), open = (x: Paper) => { if (full && !kept) store(p); set({ sheet: x }); setEd(''); setAdd(undefined); down() }
  useEffect(() => { const id = back.to; back.to = ''; if (id) requestAnimationFrame(() => (document.getElementById(id) ?? sheet.current)?.scrollIntoView({ block: 'start' })) }, [])
  const field = (k: 'title' | 'school' | 'dir' | 'cls' | 'date', l: string, ph: string) => <label className="fld"><span>{l}</span><input value={p[k]} maxLength={70} placeholder={ph} onChange={(e) => put({ [k]: e.target.value })} /></label>
  const put1 = (k: number, it: Item) => { const xs = [...subj[k]], lab = plan && xs.length === plan.length - 1 && LAB.has(xs.at(-1)?.id ?? '') && !LAB.has(it.id); xs.splice(lab ? xs.length - 1 : xs.length, 0, it); items(k, xs); setAdd(undefined) }
  return <div className="maker"><header className="top np"><h1>اصنع فرضا أو اختبارا</h1><p>اختر النوع والوحدات. يؤلف التطبيق ورقة من {EXERCISES.length} تمرينا محلولا، ثم تعدّلها كما تريد وتطبعها مع سلمها. <a href="#maker/guide">كيف يُبنى الاختبار؟</a></p></header>
    <div className="mgrid"><div className="mside np"><section className="pane form"><h2>المطلوب</h2>
      <div className="kinds" role="radiogroup" aria-label="نوع الورقة">{KINDS.map(([k, l, d]) => <button key={k} role="radio" aria-checked={w.kind === k} className={w.kind === k ? 'on' : ''} onClick={() => want({ kind: k as Kind, min: TIMES[k].includes(w.min) ? w.min : TIMES[k][0] })}><b>{l}</b><small>{d}</small></button>)}</div>
      <div className="fld"><span>الشعبة</span><div className="seg" role="radiogroup" aria-label="الشعبة">{(Object.keys(STREAMS) as Stream[]).map((k) => <button key={k} role="radio" aria-checked={w.stream === k} className={w.stream === k ? 'on' : ''} onClick={() => want({ stream: k, units: w.units.filter((n) => unit(n).streams.includes(k)) })}>{STREAMS[k].name}</button>)}</div></div>
      <div className="fld"><span>الوحدات</span><div className="chips">{us.map((u) => <button key={u.n} aria-pressed={w.units.includes(u.n)} className={w.units.includes(u.n) ? 'on' : ''} onClick={() => want({ units: w.units.includes(u.n) ? w.units.filter((x) => x !== u.n) : [...w.units, u.n].sort((a, b) => a - b) })}>{u.short}</button>)}</div></div>
      <div className="fld"><span>المدة</span><div className="seg" role="radiogroup" aria-label="المدة">{TIMES[w.kind ?? 'quiz'].map((m) => <button key={m} role="radio" aria-checked={w.min === m} className={w.min === m ? 'on' : ''} onClick={() => want({ min: m })}>{dur(length({ ...w, min: m }))}</button>)}</div><small>{plan ? `الهيكلة: ${plan.slice(0, -1).map(q).join(' + ')} نقاط، ثم تمرين تجريبي على ${pts(plan.at(-1)!)}.` : 'تُوزع النقاط حسب طول كل تمرين.'}</small></div>
      <div className="fld"><span>المستوى</span><div className="seg" role="radiogroup" aria-label="المستوى">{LEVELS.map((l, i) => <button key={l} role="radio" aria-checked={w.level === i} className={w.level === i ? 'on' : ''} onClick={() => want({ level: i })}>{l}</button>)}</div></div>
      <button className="btn" disabled={!w.units.length} onClick={make}>{full ? 'ألّف ورقة أخرى' : 'ألّف الورقة'}</button>{!w.units.length && <p className="muted">اختر وحدة واحدة على الأقل.</p>}
      {!full && <button className="btn ghost" onClick={() => put({ subj: w.kind === 'bac' ? [[], []] : [[]] })}>ابدأ من ورقة فارغة</button>}
      <details><summary>رأس الورقة</summary><div className="form">{field('title', 'العنوان', autoTitle(p))}{w.kind !== 'bac' && <div className="fld"><span>الفصل</span><div className="seg" role="radiogroup" aria-label="الفصل">{[1, 2, 3].map((t) => <button key={t} role="radio" aria-checked={p.term === t} className={p.term === t ? 'on' : ''} onClick={() => put({ term: t })}>{TERM[t]}</button>)}</div></div>}{field('dir', 'مديرية التربية لولاية', 'سطيف')}{field('school', 'المؤسسة', 'ثانوية …')}<div className="pair">{field('cls', 'القسم', '3 ع ت 1')}{field('date', 'التاريخ', '12 جانفي 2027')}</div><label className="ck"><input type="checkbox" checked={!!p.show} onChange={(e) => put({ show: e.target.checked })} /> اكتب نقاط كل سؤال في ورقة التلميذ</label></div></details></section>
      {(full || !!s.papers?.length) && <section className="pane form"><h2>أوراقي</h2>{full && !kept && <button className="btn ghost sm" onClick={() => store(p)}><Icon n="plus" s={18} /> احفظ هذه الورقة</button>}
        {s.papers?.length ? <ul className="plist">{s.papers.map((x) => <li key={x.id} className={x.id === p.id ? 'on' : ''}><button className="po" aria-current={x.id === p.id || undefined} onClick={() => open(x)}><b>{titleOf(x)}</b><small>{summary(x)}</small></button><button className="ib" aria-label={`نسخة من ${titleOf(x)}`} onClick={() => { const n = { ...structuredClone(x), id: newPaper(x.w.stream).id, title: `${titleOf(x)} (نسخة)`.slice(0, 70), ok: [] }; store(n); open(n) }}><Icon n="copy" s={18} /></button><Drop label={titleOf(x)} on={() => set((o) => ({ papers: o.papers?.filter((y) => y.id !== x.id) }))} /></li>)}</ul> : <p className="muted">الأوراق المحفوظة تبقى في هذا الجهاز، وكل تعديل عليها يُحفظ وحده.</p>}
        {full && <button className="btn ghost sm" onClick={() => { if (!kept) store(p); set({ sheet: newPaper(w.stream, { w, school: p.school, dir: p.dir, cls: p.cls, term: p.term }) }); setEd('') }}>ورقة جديدة</button>}</section>}</div>
      <div ref={sheet} className="mout">{!subj.length ? <div className="aside np"><p>تظهر الورقة هنا. تستطيع بعدها تبديل أي تمرين، حذف سؤال، تغيير النقاط، أو كتابة تمرين من عندك.</p></div> : <>
        <div className="mbar np"><div className="seg" role="radiogroup" aria-label="ما يظهر">{VIEWS.map(([v, l]) => <button key={v} role="radio" aria-checked={view === v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>{l}</button>)}</div>{FRAMED ? <small>الطباعة لا تعمل داخل هذه المعاينة. افتح التطبيق في المتصفح.</small> : <button className="btn sm" onClick={() => print()}>اطبع أو احفظ PDF</button>}</div>
        {view !== 'check' && all.map((gs, k) => gs.length > 0 && <State key={k} p={p} k={k} all={all} see={() => setView('check')} redo={() => items(k, subj[k].map(({ q: _, ...it }) => it))} />)}
        {view === 'key' && <FreeBar />}
        <article className={`prose exsheet print paper v-${view}`}>{view === 'check' ? <Check p={p} all={all} put={put} /> : <><Head p={p} answers={view === 'key'} />
          {all.map((gs, k) => <div key={k} className={k ? 'subj brk' : 'subj'}>{subj.length > 1 && <h2 className="sname">الموضوع {ORD[k]}</h2>}
            {gs.map((g, i) => { const at = subj[k].indexOf(g.it), upd = (it: Item) => items(k, subj[k].map((x, j) => (j === at ? it : x))), pl = parts(p, gs), last = i === gs.length - 1, id = `${k}-${at}`
              return <div key={g.it.id + i} id={`pe-${id}`} className="pe">{pl && (!i || last) && <h2 className="part">الجزء {last ? 'الثاني' : 'الأول'} <small>({pts(last ? g.pts : sum(gs.slice(0, -1)))})</small></h2>}
                <One g={g} t={name(p, gs, i)} answers={view === 'key'} show={!!p.show} edit={view === 'paper' && ed === id} upd={upd} tools={{
                  swap: isMine(g.e.id) ? undefined : () => { const n = swap(w, ids, g.e.id, seen); setSeen([...seen, n].slice(-24)); upd({ id: n }) }, up: at > 0 ? () => { const n = [...subj[k]]; [n[at - 1], n[at]] = [n[at], n[at - 1]]; items(k, n); setEd('') } : undefined,
                  del: () => { items(k, subj[k].filter((_, j) => j !== at)); setEd('') }, edit: () => setEd(ed === id ? '' : id), write: (open) => { const own = s.mine?.find((m) => m.id === g.e.id); set({ edit: { m: own ?? copyOf(g.e.id, open, g.it.off), at: [k, at] } }); go('maker/edit') } }} /></div> })}
            {!gs.length && <p className="muted np">لا تمارين في هذا الموضوع بعد.</p>}
            {gs.length < 5 && view === 'paper' && <div className="np madd">{add !== k ? <button className="btn ghost sm" onClick={() => setAdd(k)}><Icon n="plus" s={18} /> أضف تمرينا</button> : <Add w={w} ids={ids} on={(id) => put1(k, { id })} write={() => { set({ edit: { m: blank(w.units[0] ?? 1), at: [k, -1] } }); go('maker/edit') }} />}</div>}
            {gs.length > 0 && view === 'paper' && <p className="fin">{subj.length > 1 ? `انتهى الموضوع ${ORD[k]}` : 'انتهى الموضوع'}</p>}</div>)}</>}</article></>}</div></div></div>
}
function Drop({ label, on }: { label: string; on: () => void }) {
  const [sure, setSure] = useState(false)
  return sure ? <button className="btn sm danger" autoFocus onBlur={() => setSure(false)} onClick={on}>احذف؟</button> : <button className="ib" aria-label={`احذف ${label}`} onClick={() => setSure(true)}><Icon n="trash" s={18} /></button>
}
/** سطر واحد فوق الورقة: الوقت والنقاط، وما يحتاج إلى نظر */
function State({ p, k, all, see, redo }: { p: Paper; k: number; all: Graded[][]; see: () => void; redo: () => void }) {
  const gs = all[k], t = spec(gs, p.w.stream).min, aim = work(p.w), bad = audit(p, k, all).filter((x) => !x.ok), tot = sum(gs), own = gs.some((g) => g.it.q)
  return <p className={`mtime np${bad.length ? ' long' : ''}`}><Icon n={bad.length ? 'warn' : 'check'} s={18} /><span>{all.length > 1 && <b>الموضوع {ORD[k]}: </b>}المجموع {q(tot)} من 20، ووقت الحل المقدر {mins(t)} من {mins(aim)}. {bad.length > 0 ? <button className="lnk" onClick={see}>{bad.length === 1 ? 'ملاحظة واحدة في المراجعة' : bad.length === 2 ? 'ملاحظتان في المراجعة' : `${bad.length} ملاحظات في المراجعة`}</button> : 'الورقة سليمة.'}{own && <> <button className="lnk" onClick={redo}>أعد توزيع النقاط آليا</button></>}</span></p>
}
function Head({ p, answers }: { p: Paper; answers: boolean }) {
  const bac = p.w.kind === 'bac' && p.subj.length > 1
  return <header className="phead"><p className="rep">الجمهورية الجزائرية الديمقراطية الشعبية</p><p><span>مديرية التربية لولاية: {p.dir || '……………………'}</span><span>السنة الدراسية: <bdi dir="ltr">{yearOf()}</bdi></span></p><p><span>{p.school ? (/^(ال)?ثانوية|متقن/.test(p.school) ? p.school : `المؤسسة: ${p.school}`) : 'ثانوية: ……………………………'}</span><span>التاريخ: {p.date || '……………………'}</span></p>
    <h1>{titleOf(p)}<span>في مادة العلوم الفيزيائية</span>{answers && <small>الإجابة النموذجية وسلم التنقيط</small>}</h1><p className="line"><span>الشعبة: {STREAMS[p.w.stream].name}{p.cls && `، القسم: ${p.cls}`}</span><span>المدة: {dur(length(p.w))}</span></p>{bac && !answers && <p className="choose">على المترشح أن يختار أحد الموضوعين الآتيين:</p>}</header>
}
interface Tools { swap?: () => void; up?: () => void; del: () => void; edit: () => void; write: (open: boolean) => void }
function One({ g, t, answers, show, edit, upd, tools }: { g: Graded; t: string; answers: boolean; show: boolean; edit: boolean; upd: (it: Item) => void; tools: Tools }) {
  const { e, it } = g, paid = useOpen(`ex-${e.id}`), open = isMine(e.id) || paid
  /** أول تغيير يثبت نقاط التمرين كما هي، ثم يغير السؤال وحده */
  const quarters = () => e.steps.map((_, i) => { const j = g.on.indexOf(i); return j < 0 ? (it.q?.[i] ?? 1) : g.steps[j] * 4 }), bump = (i: number, d: number) => { const n = quarters(); n[i] = Math.max(1, Math.min(80, n[i] + d)); upd({ ...it, q: n }) }
  const b = (icon: string, l: string, f?: () => void, on?: boolean) => f && <button onClick={f} aria-pressed={on}><Icon n={icon} s={17} /> {l}</button>
  return <section><h2 className="ename">{t}: <small>({pts(g.pts)})</small></h2>
    <div className="mtools np"><span className="et"><Rich s={e.title} /></span>{!answers && <>{b('restart', 'بدّل', tools.swap)}{b('check', edit ? 'انتهيت' : 'النقاط والأسئلة', tools.edit, edit)}{b('pen', isMine(e.id) ? 'عدّل النص' : 'عدّل نسخة', () => tools.write(open))}{b('up', 'قدّم', tools.up)}{b('trash', 'احذف', tools.del)}</>}</div>
    {answers ? <Key g={g} open={open} /> : <><Blocks bs={e.intro} />{e.img && <img className="eimg" src={e.img} alt="" />}
      <ol className="mq">{g.on.map((i, j) => <li key={i}><p><Rich s={e.steps[i].q} />{show && <> <em>({q(g.steps[j])})</em></>}</p>
        {edit && <div className="qed np"><span className="stp"><button aria-label={`أنقص نقاط السؤال ${j + 1}`} disabled={g.steps[j] <= 0.25} onClick={() => bump(i, -1)}><Icon n="minus" s={17} /></button><output>{q(g.steps[j])}</output><button aria-label={`زد نقاط السؤال ${j + 1}`} onClick={() => bump(i, 1)}><Icon n="plus" s={17} /></button></span>
          <select aria-label={`مستوى السؤال ${j + 1}`} value={levelIn(g, i)} onChange={(x) => upd({ ...it, lv: { ...it.lv, [i]: +x.target.value } })}>{[1, 2, 3].map((n) => <option key={n} value={n}>{LEVEL[n]}</option>)}</select>
          {g.on.length > 1 && <button className="lnk" onClick={() => upd({ ...it, off: [...(it.off ?? []), i] })}>احذف السؤال</button>}</div>}</li>)}</ol>
      {edit && !!it.off?.length && <div className="offq np"><b>أسئلة حذفتها</b>{it.off.map((i) => <p key={i}><span><Rich s={e.steps[i].q} /></span><button className="lnk" onClick={() => upd({ ...it, off: it.off!.filter((x) => x !== i) })}>أرجعه</button></p>)}</div>}</>}</section>
}
/** شبكة التنقيط: عناصر الإجابة، والعلامة مجزأة، ومجموع السؤال */
function Key({ g, open }: { g: Graded; open: boolean }) {
  const { e } = g
  return <>{!open && <LockCard k={`ex-${e.id}`} t={e.title}>الإجابة النموذجية لهذا التمرين مقفلة. أسئلته ونقاطها أسفله.</LockCard>}
    <table className="kgrid"><thead><tr><th>عناصر الإجابة</th><th>مجزأة</th><th>المجموع</th></tr></thead>{g.on.map((i, j) => { const x = e.steps[i], n = Math.round(g.steps[j] * 4), rows = open && x.a.length ? group(x.a, partial(x.a, n)) : []
      return <tbody key={i}><tr className="kq"><th colSpan={rows.length ? 3 : 2}><span className="n">{j + 1}.</span> <Rich s={x.q} />{open && !x.a.length && <small> (لم تكتب جوابه بعد)</small>}</th>{!rows.length && <td className="kt">{q(g.steps[j])}</td>}</tr>
        {rows.map(([bs, v], r) => <tr key={r}><td className="ka"><Blocks bs={bs} /></td><td className="kp"><bdi dir="ltr">{v > 1 ? `0,25×${v}` : v ? '0,25' : ''}</bdi></td>{!r && <td className="kt" rowSpan={rows.length}>{q(g.steps[j])}</td>}</tr>)}</tbody> })}
      <tfoot><tr><th colSpan={2}>مجموع التمرين</th><td className="kt">{q(g.pts)}</td></tr></tfoot></table></>
}
/** كل عنصر له نقاط يأخذ معه ما قبله من شرح */
function group(a: Block[], ps: number[]): [Block[], number][] {
  const out: [Block[], number][] = []; let cur: Block[] = []
  a.forEach((b, i) => { cur.push(b); if (ps[i]) { out.push([cur, ps[i]]); cur = [] } })
  if (cur.length) { if (out.length) out.at(-1)![0].push(...cur); else out.push([cur, 0]) }
  return out
}
function Add({ w, ids, on, write }: { w: Want; ids: string[]; on: (id: string) => void; write: () => void }) {
  const s = useStore(), left = pool(w).filter((e) => !ids.includes(e.id)), mine = (s.mine ?? []).filter((m) => !ids.includes(m.id)), txt = (e: Exercise) => e.title.replace(/\$/g, '')
  return <div className="form"><label className="fld"><span>من تمارين التطبيق</span><select value="" onChange={(e) => on(e.target.value)}><option value="" disabled>{left.length} تمرينا من الوحدات المحددة</option>{UNITS.filter((u) => w.units.includes(u.n)).map((u) => <optgroup key={u.n} label={u.short}>{left.filter((e) => e.unit === u.n).map((e) => <option key={e.id} value={e.id}>{txt(e)} ({LEVELS[e.level]}، {solve(e, w.stream)} د{LAB.has(e.id) ? '، تجريبي' : ''})</option>)}</optgroup>)}</select></label>
    {mine.length > 0 && <label className="fld"><span>من تماريني</span><select value="" onChange={(e) => on(e.target.value)}><option value="" disabled>اختر</option>{mine.map((m) => <option key={m.id} value={m.id}>{m.title || 'تمرين بلا عنوان'} ({unit(m.unit).short})</option>)}</select></label>}
    <button className="btn ghost sm" onClick={write}><Icon n="pen" s={18} /> اكتب تمرينا من عندك</button></div>
}
/** المراجعة: ما يتحقق منه التطبيق، جدول المواصفات، وما يبقى على الأستاذ */
function Check({ p, all, put }: { p: Paper; all: Graded[][]; put: (x: Partial<Paper>) => void }) {
  const ok = p.ok ?? [], pc = (v: number, t: number) => `${Math.round((100 * v) / (t || 1))}%`
  return <><header className="chead"><h1>مراجعة: {titleOf(p)}</h1><p><span>{summary(p)}</span><span>المدة: {dur(length(p.w))}</span></p></header>
    {all.map((gs, k) => { const t = spec(gs, p.w.stream), ns = audit(p, k, all); return <section key={k}>{all.length > 1 && <h2>الموضوع {ORD[k]}</h2>}{!gs.length ? <p>لا تمارين بعد.</p> : <>
      <h3>جدول المواصفات</h3><div className="scroll"><table className="sgridt"><thead><tr><th>التمرين</th>{LEVEL.slice(1).map((l) => <th key={l}>{l.split(' ')[0]}</th>)}<th>النقاط</th><th>الوقت</th></tr></thead><tbody>{t.rows.map((r, i) => <tr key={i}><th>{name(p, gs, i).replace('التمرين ', '')}<small>{unit(r.g.e.unit).short}</small></th>{r.lv.map((v, j) => <td key={j}>{v ? q(v) : '-'}</td>)}<td><b>{q(r.pts)}</b></td><td>{r.min} د</td></tr>)}</tbody><tfoot><tr><th>المجموع</th>{t.sum.map((v, j) => <td key={j}>{q(v)} <small>({pc(v, t.pts)})</small></td>)}<td><b>{q(t.pts)}</b></td><td>{t.min} د</td></tr></tfoot></table></div>
      <h3>ما تحقق منه التطبيق</h3><ul className="chk">{ns.map((n) => <li key={n.t} className={n.ok ? 'ok' : 'no'}><Icon n={n.ok ? 'check' : 'warn'} s={19} /><span><b>{n.t}{!n.ok && <i className="vh"> (يحتاج نظرا)</i>}:</b> {n.d}</span></li>)}</ul></>}</section> })}
    <section><h3>ما تراجعه أنت</h3><div className="cks one">{byHand(p).map(([k, l]) => <label key={k} className="ck"><input type="checkbox" checked={ok.includes(k)} onChange={(e) => put({ ok: e.target.checked ? [...ok, k] : ok.filter((x) => x !== k) })} /> <span>{l}</span></label>)}</div>
      <p className="muted">مستوى كل سؤال تقدير من فعله («اذكر»، «احسب»، «استنتج»). صححه من زر «النقاط والأسئلة» في الورقة. القواعد مأخوذة من <a href="#maker/guide">دليل بناء الاختبار</a>.</p></section></>
}
