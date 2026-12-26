import { useEffect, useMemo, useState } from 'react'
import { UNITS, unit, type Stream, STREAMS } from '../content/units'
import { mins } from '../lib/coach'
import { EXERCISES, type Exercise } from '../lib/content'
import { TIMES, draw, length, pool, scale, solve, swap, work, type Want } from '../lib/maker'
import { set, useStore } from '../lib/store'
import { Blocks, Icon, Rich } from '../ui/bits'
import { FreeBar, LockCard } from '../ui/Gate'
import { useOpen } from '../lib/free'

const FRAMED = (() => { try { return self !== top } catch { return true } })()
const ORD = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس'], q = (v: number) => String(+v.toFixed(2)).replace('.', ',')
const LEVELS = ['منوع', 'سهل', 'متوسط', 'صعب'], dur = (m: number) => `${Math.floor(m / 60)} سا${m % 60 ? ` ${m % 60} د` : ''}`
export interface Draft { w: Want; ids: string[]; title: string; school: string; cls: string; date: string }
export function MakerPage() {
  const s = useStore(), d: Draft = s.sheet ?? { w: { stream: s.stream, units: [1], min: 60, level: 0 }, ids: [], title: '', school: '', cls: '', date: '' }, { w, ids } = d
  const put = (p: Partial<Draft>) => set((o) => ({ sheet: { ...(o.sheet ?? d), ...p } })), want = (p: Partial<Want>) => put({ w: { ...w, ...p } })
  const [key, setKey] = useState(false), [seen, setSeen] = useState<string[]>([]), [add, setAdd] = useState(false), es = useMemo(() => ids.flatMap((id) => EXERCISES.find((e) => e.id === id) ?? []), [ids]), sc = useMemo(() => scale(es), [es])
  const t = es.reduce((a, e) => a + solve(e, w.stream), 0), aim = work(w), us = UNITS.filter((u) => u.streams.includes(w.stream)), left = pool(w).filter((e) => !ids.includes(e.id))
  const title = d.title.trim() || (w.min === 60 ? 'فرض محروس' : w.min ? 'اختبار' : 'بكالوريا تجريبية')
  useEffect(() => { const o = document.title; document.title = `${title}، العلوم الفيزيائية${key ? '، الإجابة' : ''}`; return () => { document.title = o } }, [title, key])
  const gone = w.units.filter((n) => !es.some((e) => e.unit === n)).map((n) => unit(n).short)
  const field = (k: 'title' | 'school' | 'cls' | 'date', l: string, ph: string) => <label className="fld"><span>{l}</span><input value={d[k]} maxLength={70} placeholder={ph} onChange={(e) => put({ [k]: e.target.value })} /></label>
  return <div className="maker"><header className="top np"><h1>اصنع فرضا أو اختبارا</h1><p>اختر الوحدات والمدة، فيؤلف لك التطبيق ورقة من {EXERCISES.length} تمرينا محلولا، ويوزع 20 نقطة على الأسئلة، ويكتب الإجابة النموذجية بسلمها.</p></header>
    <div className="mgrid"><section className="pane form np"><h2>المطلوب</h2>
      <div className="fld"><span>الشعبة</span><div className="seg" role="radiogroup" aria-label="الشعبة">{(Object.keys(STREAMS) as Stream[]).map((k) => <button key={k} role="radio" aria-checked={w.stream === k} className={w.stream === k ? 'on' : ''} onClick={() => want({ stream: k, units: w.units.filter((n) => unit(n).streams.includes(k)) })}>{STREAMS[k].name}</button>)}</div></div>
      <div className="fld"><span>الوحدات</span><div className="chips">{us.map((u) => <button key={u.n} aria-pressed={w.units.includes(u.n)} className={w.units.includes(u.n) ? 'on' : ''} onClick={() => want({ units: w.units.includes(u.n) ? w.units.filter((x) => x !== u.n) : [...w.units, u.n].sort((a, b) => a - b) })}>{u.short}</button>)}</div></div>
      <label className="fld"><span>المدة</span><select value={w.min} onChange={(e) => want({ min: +e.target.value })}>{TIMES.map(([m, l]) => <option key={m} value={m}>{m ? l : `${l}، ${dur(length({ ...w, min: 0 }))}`}</option>)}</select></label>
      <div className="fld"><span>المستوى</span><div className="seg" role="radiogroup" aria-label="المستوى">{LEVELS.map((l, i) => <button key={l} role="radio" aria-checked={w.level === i} className={w.level === i ? 'on' : ''} onClick={() => want({ level: i })}>{l}</button>)}</div></div>
      <button className="btn" disabled={!w.units.length} onClick={() => { const n = draw(w, [], seen); put({ ids: n }); setSeen([...seen, ...n].slice(-24)); setAdd(false) }}>{ids.length ? 'ألّف ورقة أخرى' : 'ألّف الورقة'}</button>{!w.units.length && <p className="muted">اختر وحدة واحدة على الأقل.</p>}
      <details><summary>رأس الورقة</summary><div className="form">{field('title', 'العنوان', 'الفرض الأول للفصل الثاني')}{field('school', 'المؤسسة', 'ثانوية …')}<div className="pair">{field('cls', 'القسم', '3 ع ت 1')}{field('date', 'التاريخ', '12 جانفي 2027')}</div></div></details></section>
      <div>{!es.length ? <div className="aside np"><p>تظهر الورقة هنا. تستطيع بعدها تبديل أي تمرين أو حذفه أو إضافة آخر.</p></div> : <>
        <div className="mbar np"><div className="seg" role="radiogroup" aria-label="ما يظهر">{([[false, 'ورقة التلميذ'], [true, 'الإجابة والسلم']] as const).map(([v, l]) => <button key={l} role="radio" aria-checked={key === v} className={key === v ? 'on' : ''} onClick={() => setKey(v)}>{l}</button>)}</div>{FRAMED ? <small>الطباعة لا تعمل داخل هذه المعاينة. افتح التطبيق في المتصفح.</small> : <button className="btn sm" onClick={() => print()}>اطبع أو احفظ PDF</button>}</div>
        <p className={`mtime np${t > aim * 1.2 ? ' long' : ''}`}><Icon n="clock" s={18} /> وقت الحل المقدر {mins(t)}، والمتاح {mins(aim)} بعد القراءة والمراجعة.{t > aim * 1.2 ? ' الورقة طويلة: احذف تمرينا أو بدّله.' : t < aim * 0.75 ? ' الورقة قصيرة: أضف تمرينا.' : ''}{gone.length > 0 && ` لا تمرين فيها من: ${gone.join('، ')}.`}</p>
        {key && <FreeBar />}<article className="prose exsheet print"><header><p><span>{d.school || 'المؤسسة: ……………………'}</span><span>{d.date || 'التاريخ: ……………'}</span></p><h1>{title} في العلوم الفيزيائية{key && <small>الإجابة النموذجية وسلم التنقيط</small>}</h1><p><span>القسم: {d.cls || `3 ثانوي، ${STREAMS[w.stream].name}`}</span><span>المدة: {dur(length(w))}</span></p></header>
          {es.map((e, i) => <One key={e.id} e={e} i={i} pts={sc[i]} answers={key} tools={<div className="mtools np"><button onClick={() => { const n = swap(w, ids, e.id, seen); setSeen([...seen, n].slice(-24)); put({ ids: ids.map((x) => (x === e.id ? n : x)) }) }}><Icon n="restart" s={17} /> بدّل</button>{i > 0 && <button onClick={() => { const n = [...ids]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; put({ ids: n }) }}>قدّم</button>}<button onClick={() => put({ ids: ids.filter((x) => x !== e.id) })}><Icon n="trash" s={17} /> احذف</button></div>} />)}
          <footer><span>بالتوفيق</span><span>من تمارين تطبيق «المسار الصحيح»</span></footer></article>
        {es.length < 5 && <div className="np madd">{!add ? <button className="btn ghost" onClick={() => setAdd(true)}><Icon n="plus" s={18} /> أضف تمرينا</button> : <label className="fld"><span>اختر تمرينا من الوحدات المحددة</span><select value="" onChange={(e) => { put({ ids: [...ids, e.target.value] }); setAdd(false) }}><option value="" disabled>{left.length} تمرينا</option>{us.filter((u) => w.units.includes(u.n)).map((u) => <optgroup key={u.n} label={u.short}>{left.filter((e) => e.unit === u.n).map((e) => <option key={e.id} value={e.id}>{e.title.replace(/\$/g, '')} ({LEVELS[e.level]}، {solve(e, w.stream)} د)</option>)}</optgroup>)}</select></label>}</div>}</>}</div></div></div>
}
function One({ e, i, pts, answers, tools }: { e: Exercise; i: number; pts: { pts: number; steps: number[] }; answers: boolean; tools: React.ReactNode }) {
  const open = useOpen(`ex-${e.id}`)
  return <section><h2>التمرين {ORD[i]} <small>({q(pts.pts)} {pts.pts > 10 ? 'نقطة' : 'نقاط'})</small></h2>{tools}{!answers && <Blocks bs={e.intro} />}{answers && <p className="muted">{e.title}</p>}{answers && !open && <LockCard k={`ex-${e.id}`} t={e.title}>الإجابة النموذجية لهذا التمرين مقفلة. أسئلته ونقاطها أسفله.</LockCard>}
    <ol className="mq">{e.steps.map((x, j) => <li key={j}>{answers ? <><p className="q"><b>{q(pts.steps[j])} ن</b> <Rich s={x.q} /></p>{open && <div className="sol"><Blocks bs={x.a} /></div>}</> : <p><Rich s={x.q} /> <em>({q(pts.steps[j])})</em></p>}</li>)}</ol></section>
}
