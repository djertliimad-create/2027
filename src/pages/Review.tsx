import { useMemo, useState } from 'react'
import { UNITS, unit, tint } from '../content/units'
import { FORMULAS, TERMS, core } from '../lib/content'
import { day, nextCard, set, useStore } from '../lib/store'
import { Extra, M, Rich } from '../ui/bits'

export const Tabs = ({ on }: { on: string }) => <nav className="seg wide" aria-label="المراجعة">{[['review', 'البطاقات'], ['formulas', 'القوانين'], ['glossary', 'المصطلحات'], ['tools', 'الأدوات']].map(([h, l]) => <a key={h} href={`#${h}`} aria-current={on === h ? 'page' : undefined} className={on === h ? 'on' : ''}>{l}</a>)}</nav>
const useUnits = () => { const s = useStore(); return UNITS.filter((u) => u.streams.includes(s.stream)) }
const Chips = ({ u, setU }: { u: number; setU: (n: number) => void }) => <div className="chips">{[{ n: 0, short: 'كل الوحدات' }, ...useUnits()].map((x) => <button key={x.n} className={u === x.n ? 'on' : ''} onClick={() => setU(x.n)}>{x.short}</button>)}</div>
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')

export function Cards() {
  const s = useStore(), [u, setU] = useState(0), [flip, setFlip] = useState(false), [seen, setSeen] = useState(0)
  const deck = u ? FORMULAS.filter((f) => f.unit === u) : core(FORMULAS), due = deck.filter((f) => !s.cards[f.id] || s.cards[f.id].due <= day()), again = due.filter((f) => s.cards[f.id]?.box === 1), fresh = due.filter((f) => !again.includes(f)), f = fresh[0] ?? again[0]
  const ans = (ok: boolean) => { setFlip(false); setSeen(seen + 1); set((o) => ({ cards: { ...o.cards, [f.id]: nextCard(o.cards[f.id], ok) } })) }
  const known = deck.filter((x) => (s.cards[x.id]?.box ?? 0) >= 3).length
  return <><header className="top"><h1>المراجعة</h1><Tabs on="review" /></header><div className="wrap"><Chips u={u} setU={(v) => { setU(v); setFlip(false) }} />
    {f ? <div className="flash"><button className="card" style={tint(unit(f.unit))} onClick={() => setFlip(!flip)} aria-label={flip ? 'أخفِ القانون' : 'أظهر القانون'}><small>{unit(f.unit).short}</small>{flip ? <><M t={f.tex} d /><p><Rich s={f.note} /></p></> : <><h2><Rich s={f.name} /></h2><p>اكتب القانون على ورقة، ثم انقر للتحقق</p></>}</button>
      <div className="ans">{flip ? <><button className="btn ghost" onClick={() => ans(false)}>لم أتذكره</button><button className="btn" onClick={() => ans(true)}>تذكرته</button></> : <button className="btn" onClick={() => setFlip(true)}>أظهر القانون</button>}</div></div>
      : <div className="flash done"><h2>لا بطاقات متبقية اليوم</h2><p>راجعت {seen} بطاقة. تعود كل بطاقة بعد 1 ثم 2 ثم 4 ثم 8 ثم 16 يوما ما دمت تتذكرها.</p></div>}
    <p className="muted center-t">{due.length} للمراجعة اليوم · {known} من {deck.length} محفوظة جيدا</p></div></>
}
export function Formulas({ at = '' }: { at?: string }) {
  const own = useUnits(), f0 = FORMULAS.find((f) => `f-${f.id}` === at), us = !f0 || own.some((u) => u.n === f0.unit) ? own : [...own, unit(f0.unit)], [q, setQ] = useState(''), hit = (f: (typeof FORMULAS)[number]) => !q || norm(f.name + ' ' + f.tex).includes(norm(q))
  return <><header className="top"><h1>المراجعة</h1><Tabs on="formulas" /></header><div className="wrap wide"><input id="fq" type="search" className="search" placeholder="ابحث عن قانون" aria-label="ابحث عن قانون" value={q} onChange={(e) => setQ(e.target.value)} />
    {us.map((u) => { const fs = FORMULAS.filter((f) => f.unit === u.n && hit(f)); return fs.length > 0 && <section key={u.n} className="fsheet"><h2><i className="dot" style={{ background: u.color }} />{u.short}</h2><div className="fgrid">{fs.map((f) => <div key={f.id} id={`f-${f.id}`}><b><Rich s={f.name} />{f.extra && <> <Extra /></>}</b><M t={f.tex} d /><small><Rich s={f.note} /></small></div>)}</div></section> })}
    {!us.some((u) => FORMULAS.some((f) => f.unit === u.n && hit(f))) && <p className="aside">لا يوجد قانون يطابق «{q}».</p>}</div></>
}
export function Glossary() {
  const [q, setQ] = useState(''), xs = useMemo(() => TERMS.filter((t) => !q || norm([t.ar, t.fr, t.en, t.def].join(' ')).includes(norm(q))), [q])
  return <><header className="top"><h1>المراجعة</h1><Tabs on="glossary" /></header><div className="wrap wide"><input id="gq" type="search" className="search" placeholder="ابحث بالعربية أو الفرنسية أو الإنجليزية" aria-label="ابحث عن مصطلح" value={q} onChange={(e) => setQ(e.target.value)} />
    <ul className="terms">{xs.map((t) => <li key={t.ar} id={`t-${TERMS.indexOf(t)}`}><b>{t.ar}</b><span dir="ltr" lang="fr">{t.fr}</span><span dir="ltr" lang="en">{t.en}</span><p>{t.def}</p></li>)}</ul>{!xs.length && <p className="aside">لا يوجد مصطلح يطابق «{q}».</p>}</div></>
}
