/** البكالوريات السابقة: كل المواضيع الرسمية، ما يتكرر فيها، وحل موضوع كامل بالوقت */
import { useState } from 'react'
import { STREAMS, UNITS, unit, type Stream } from '../content/units'
import { ORD, plural } from '../lib/coach'
import { EXERCISES } from '../lib/content'
import { taughtOf } from '../lib/free'
import { share, type Item } from '../lib/maker'
import { fix, newPaper } from '../lib/paper'
import { NAMES, PAPERS, bacOf, idsOf, nameOf, official, placeIn, session, shares, sideOf, type Bac } from '../lib/papers'
import { go } from '../lib/route'
import { set, useStore } from '../lib/store'
import { Icon, Rich } from '../ui/bits'
import { FreeBar } from '../ui/Gate'
import { StreamPick } from './Home'
import { ExRow } from './Units'

const n = (v: number) => String(+v.toFixed(2)).replace('.', ','), EX = new Map(EXERCISES.map((e) => [e.id, e])), unitOf = (id: string) => EX.get(id)?.unit
const LAST = PAPERS[0].y, FIRST = PAPERS.at(-1)!.y, NOW = 2018
const papers = (k: number) => plural(k, 'موضوع', 'موضوعان', 'مواضيع')
/** رقم الوحدة ولونها معا: لا يُعرف بلونه فقط */
const Tag = ({ u }: { u: number }) => <i className="utag" style={{ background: unit(u).color }}>{u}</i>

export default function BacPage({ at }: { at?: string }) {
  const p = bacOf(at)
  return p ? <One key={p.key} p={p} /> : <All />
}
/** أكثر الأفكار تكرارا في مواضيع الشعبة */
const common = (side: Bac['st'], us: number[], from: number) => us.flatMap((u) => taughtOf(u).ideas.map((x, i) => ({ u, i, t: x.t.replace(/\*\*/g, ''), k: x.refs?.filter((id) => { const { p } = placeIn(id)!; return p.st === side && p.y >= from }).length ?? 0 }))).filter((x) => x.k > 1).sort((a, b) => b.k - a.k).slice(0, 8)
function All() {
  const s = useStore(), side = sideOf(s.stream), mine = PAPERS.filter((p) => p.st === side), [u, setU] = useState(0), [from, setFrom] = useState(0), us = UNITS.filter((x) => x.streams.includes(s.stream))
  const all = mine.flatMap((p) => idsOf(p).flat()), done = all.filter((id) => s.ex[id]).length, sh = shares(side, unitOf, from), top = sh.rows[0]?.pts || 1, xs = all.filter((id) => unitOf(id) === u), pick = (k: number) => { setU(k); scrollTo(0, 0) }
  return <><header className="top"><h1>البكالوريات السابقة</h1><p>كل مواضيع العلوم الفيزيائية الرسمية لشعبة {NAMES[side]} من {FIRST} إلى {LAST}: {papers(mine.length * 2)}، فيها {all.length} تمرينا محلولا بسلم التنقيط. أنجزت منها {done}.</p><StreamPick /></header>
    <FreeBar />
    <div className="wrap bacs"><div className="chips" role="group" aria-label="الوحدة">{[{ n: 0, short: 'كل المواضيع' }, ...us].map((x) => <button key={x.n} aria-pressed={u === x.n} className={u === x.n ? 'on' : ''} onClick={() => setU(x.n)}>{x.short}</button>)}</div>
      {u ? <section><h2>{unit(u).short}: {xs.length} تمرينا من البكالوريا</h2><p className="muted">من الأحدث إلى الأقدم. <a href={`#unit-${u}/ideas`}>أفكار تتكرر في هذه الوحدة</a></p><div className="rows">{xs.map((id) => <ExRow key={id} e={EX.get(id)!} />)}</div></section> : <>
        <section className="pane again"><header><h2>ما الذي يتكرر؟</h2><div className="seg" role="group" aria-label="السنوات">{([[0, `منذ ${FIRST}`], [NOW, `منذ ${NOW}`]] as const).map(([y, l]) => <button key={y} aria-pressed={from === y} className={from === y ? 'on' : ''} onClick={() => setFrom(y)}>{l}</button>)}</div></header>
          <p className="muted">متوسط نقاط كل وحدة في الموضوع الواحد، وفي كم موضوع جاءت من {sh.of}. اضغط على وحدة لترى تمارينها.</p>
          <ul>{sh.rows.map((r) => { const off = !unit(r.n).streams.includes(s.stream), body = <><Tag u={r.n} /><span>{unit(r.n).short}{off && <small>لم تعد في برنامج شعبتك</small>}</span><b><u style={{ width: `${(100 * r.pts) / top}%` }} /></b><em>{n(+r.pts.toFixed(1))} ن</em><small>{r.times} من {sh.of}</small></>; return <li key={r.n}>{off ? <div>{body}</div> : <button onClick={() => pick(r.n)}>{body}</button>}</li> })}</ul></section>
        <section><h2>الأفكار الأكثر تكرارا</h2><p className="muted">عدد التمارين الرسمية التي جاءت فيها كل فكرة في شعبتك{from ? ` منذ ${from}` : ''}. اضغط على فكرة ليشرحها الأستاذ.</p><div className="rows">{common(side, us.map((x) => x.n), from).map((x) => <a key={`${x.u}.${x.i}`} className="row" href={`#teach/idea/${x.u}/${x.i + 1}`}><Tag u={x.u} /><span><b><Rich s={x.t} /></b><small>{unit(x.u).short}</small></span><em>{plural(x.k, 'تمرين', 'تمرينان', 'تمارين')}</em></a>)}</div></section>
        <h2>المواضيع حسب السنة</h2>
        <div className="years">{mine.map((p) => { const ids = idsOf(p).flat(), ok = ids.filter((id) => s.ex[id]).length; return <a key={p.key} className="year" href={`#bac/${p.key}`} aria-label={`${nameOf(p)}، أنجزت ${ok} من ${ids.length}`}><h3 dir="ltr">{p.y}</h3>{p.n > 1 && <small>{session(p)}</small>}
          {p.subj.map((_, k) => <p key={k}><span>{ORD[k]}</span>{idsOf(p)[k].map((id) => <Tag key={id} u={unitOf(id)!} />)}</p>)}
          <footer><i><u style={{ width: `${(100 * ok) / ids.length}%` }} /></i><small>{ok} من {ids.length}</small></footer></a> })}</div></>}
      <p className="credit">الأسئلة بصياغة التطبيق وحلولها من إعداده، والمعطيات والنقاط من المواضيع الرسمية للديوان الوطني للامتحانات والمسابقات. في صفحة كل موضوع رابطان إلى نصه وتصحيحه في أرشيف <bdi dir="ltr">eddirasa.com</bdi>.</p></div></>
}
/** الورقة الرسمية في أداة الأستاذ: نقاط كل تمرين كما جاءت، موزعة على أسئلة التطبيق */
export const sheetOf = (p: Bac, stream: Stream) => newPaper(stream, { w: { stream, units: [...new Set(idsOf(p).flat().map((id) => unitOf(id)!))].sort(), min: 0, level: 0, kind: 'bac' }, title: nameOf(p), subj: p.subj.map((x) => x.flatMap((t) => { const q = Math.round(t.pts * 4), cut = share(t.at.map((id) => EX.get(id)!.pts), q); return t.at.map((id, i): Item => ({ id, q: share(EX.get(id)!.steps.map((y) => y.pts), cut[i]) })) })) })
function One({ p }: { p: Bac }) {
  const s = useStore(), [sure, setSure] = useState(false), stream: Stream = sideOf(s.stream) === p.st ? s.stream : p.st === 'SE' ? 'SE' : 'TM', st = STREAMS[stream], [text, key] = official(p), subj = idsOf(p), x = s.exam, left = x && (!x.end || Object.keys(x.marks).length < x.ids.reduce((a, id) => a + (EX.get(id)?.steps.length ?? 0), 0)), teacher = s.role === 'teacher'
  const mine = PAPERS.filter((y) => y.st === p.st), i = mine.indexOf(p), old = subj.some((ids) => ids.some((id) => !unit(unitOf(id)!).streams.includes(stream)))
  const start = () => { set({ exam: { ids: subj[0], alt: subj[1], stream, start: Date.now(), marks: {}, bac: p.key } }); go('exam') }
  // الورقة التي يعمل عليها الأستاذ تُحفظ أولا في أوراقه
  const make = () => { set((o) => { const now = o.sheet && fix(o.sheet, o.stream), keep = now?.subj.some((y) => y.length) && !o.papers?.some((y) => y.id === now.id); return { ...(keep && { papers: [now!, ...(o.papers ?? [])].slice(0, 40) }), sheet: sheetOf(p, stream) } }); go('maker') }
  return <><header className="top"><a href="#bac">البكالوريات السابقة</a><h1>{nameOf(p)}</h1><p>{NAMES[p.st]}. موضوعان على 20 نقطة يختار التلميذ أحدهما. المدة {st.hours === 3.5 ? '3 ساعات و30 دقيقة' : '4 ساعات و30 دقيقة'}، والمعامل {st.coef}.</p>
    <div className="acts"><button className="btn" onClick={() => (left ? setSure(true) : start())}><Icon n="clock" s={18} /> حل هذا الموضوع بالوقت</button>{teacher && <button className="btn ghost" onClick={make}><Icon n="list" s={18} /> افتحه في أداة الاختبارات</button>}<a className="btn ghost" href={text} target="_blank" rel="noopener noreferrer"><Icon n="globe" s={18} /> الموضوع الرسمي</a><a className="btn ghost" href={key} target="_blank" rel="noopener noreferrer"><Icon n="globe" s={18} /> التصحيح الرسمي</a></div>
    {sure && <div className="aside" role="alert"><p>{x?.end ? 'لديك موضوع أنهيته ولم تكمل تصحيحه.' : 'لديك موضوع بالوقت لم تنهه.'} إذا بدأت هذا فستفقده.</p><div className="acts"><a className="btn sm" href="#exam">عد إليه</a><button className="btn ghost sm" onClick={start}>ابدأ الموضوع الجديد</button></div></div>}</header>
    <FreeBar />
    <div className="wrap bacs">{old && <p className="aside">في هذا الموضوع تمارين من وحدة لم تعد اليوم في برنامج {st.name}.</p>}
      {p.subj.map((ts, k) => { const ids = subj[k]; return <section key={k}><h2>الموضوع {ORD[k]} <small>أنجزت {ids.filter((id) => s.ex[id]).length} من {ids.length}</small></h2><div className="rows">{ts.flatMap((t, j) => t.at.map((id, m) => { const e = EX.get(id)!; return <a key={id} className="row" href={`#ex-${id}`}><i className="dot" style={{ background: unit(e.unit).color }}>{s.ex[id] ? <Icon n="check" s={16} /> : null}</i><span><b><Rich s={e.title} /></b><small>{j === ts.length - 1 ? 'التمرين التجريبي' : `التمرين ${ORD[j]}`}{t.at.length > 1 && `، الجزء ${ORD[m]}`} · {unit(e.unit).short}</small></span><em>{m ? '' : `${n(t.pts)} ن`}</em></a> }))}</div></section> })}
      <nav className="near2" aria-label="مواضيع أخرى">{mine[i + 1] && <a href={`#bac/${mine[i + 1].key}`}><Icon n="prev" s={18} /> {nameOf(mine[i + 1])}</a>}{mine[i - 1] && <a href={`#bac/${mine[i - 1].key}`}>{nameOf(mine[i - 1])} <Icon n="next" s={18} /></a>}</nav></div></>
}
