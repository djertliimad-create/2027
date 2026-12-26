import { useEffect, useState } from 'react'
import { unit } from '../content/units'
import { LESSONS } from '../lib/content'
import { set } from '../lib/store'
import { SIMS, sim } from '../sims/defs'
import type { SimDef } from '../sims/types'
import { Extra, Icon, Txt } from '../ui/bits'
import { CalcPanel, useDigits } from '../ui/Calc'
import { Charts, Field, Readouts, Stage, Toolbar, useSim } from '../ui/Lab'

const TABS = [['props', 'المقادير', 'sliders'], ['calc', 'الحساب', 'formula'], ['chart', 'المنحنى', 'chart'], ['tasks', 'جرّب', 'bulb'], ['layers', 'الطبقات', 'eye']] as const
function Editor({ d }: { d: SimDef }) {
  const sig = useDigits()
  const s = useSim(d), [tab, setTab] = useState<string>('props'), ls = LESSONS.filter((l) => l.sim === d.id)
  useEffect(() => { set((o) => ({ labs: { ...o.labs, [d.id]: 1 } })) }, [d])
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.code === 'Space' && d.timeline && !(e.target as HTMLElement).closest('button,input,select,summary,a')) { e.preventDefault(); s.toggle() } }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) })
  return <div className={`editor t-${tab}`}><div className="ed0">
    <aside className="side">
      <section className="p-layers"><h2>الطبقات</h2><ul className="layers"><li className="root"><Icon n="cube" s={16} />{d.title}</li>{d.layers.map((l) => <li key={l.key}><button aria-pressed={s.L[l.key]} onClick={() => s.setL((o) => ({ ...o, [l.key]: !o[l.key] }))}><span><Txt s={l.label} /></span><Icon n={s.L[l.key] ? 'eye' : 'eyeoff'} s={18} /></button></li>)}</ul></section>
      <section className="p-tasks"><p className="blurb"><Txt s={d.blurb} /></p><h2>جرّب بنفسك</h2><ol className="tasks">{d.tasks.map((x) => <li key={x.do}><details><summary><Txt s={x.do} /></summary><p><Txt s={x.see} /></p></details></li>)}</ol>
        {ls.length > 0 && <p className="links">{ls.map((l) => <a key={l.id} href={`#lesson-${l.id}`}><Icon n="book" s={16} />{l.title}</a>)}</p>}</section>
    </aside>
    <div className="center"><Stage s={s} /><Toolbar s={s} full /></div>
    <div className="tabbar" role="tablist">{TABS.map(([k, n, i]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}><Icon n={i} s={18} />{n}</button>)}</div>
    <section className="p-chart"><Charts s={s} /></section>
    <aside className="insp"><section className="p-props"><h2>المقادير <button className="mini-b" onClick={s.reset}>القيم الأصلية</button></h2>
      {d.presets && <div className="chips">{d.presets.map((q) => <button key={q.label} onClick={() => s.change(q.p)} className={Object.entries(q.p).every(([k, v]) => s.p[k] === v) ? 'on' : ''}><Txt s={q.label} /></button>)}</div>}
      {d.params.map((x) => <Field key={x.key} d={x} v={s.p[x.key]} set={(v) => s.change({ [x.key]: v })} />)}</section>
      <section className="p-reads"><h2>القراءات</h2><Readouts s={s} /></section></aside></div>
    <CalcPanel s={s} sig={sig} />
  </div>
}
export default function LabPage({ id }: { id: string }) {
  const d = sim(id); if (!d) return <p className="aside">هذا المخبر غير موجود. <a href="#lab">كل المخابر</a></p>
  const i = SIMS.indexOf(d), nx = SIMS[(i + 1) % SIMS.length], u = unit(d.unit)
  return <div className="labpage"><header><a className="tool" href="#lab" aria-label="كل المخابر" title="كل المخابر"><Icon n="prev" /></a><h1>{d.title}</h1><i className="dot" style={{ background: u.color }} /><a className="crumb" href={`#unit-${u.n}`}>{u.short}</a>{d.extra && <Extra />}<button className="tocalc" onClick={() => document.getElementById('calc')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' })}><Icon n="formula" s={18} /> المعادلات والحساب</button><a className="nxt" href={`#lab-${nx.id}`}>{nx.title} <Icon n="next" s={18} /></a></header><Editor key={id} d={d} /></div>
}
