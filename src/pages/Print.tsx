import { useEffect, type ReactNode } from 'react'
import { UNITS, unit } from '../content/units'
import { EXERCISES, FORMULAS, LESSONS, PART, core, type Block } from '../lib/content'
import { Art, Blocks, M, Rich } from '../ui/bits'
import { DOCS } from '../ui/docs'

/** داخل إطار معزول يتجاهل المتصفح أمر الطباعة */
const FRAMED = window.self !== window.top
const pts = (v: number) => String(+v.toFixed(2)).replace('.', ',')
/** الصفحة المطبوعة: كل حل مكشوف، ولا شيء يحتاج إلى نقر */
const Body = ({ bs }: { bs: Block[] }) => <>{bs.map((b, i) => (b.t === 'app' ? <section key={i} className="app"><h3><Rich s={b.s} /></h3><Blocks bs={b.blocks} /><h4>الحل</h4><div className="sol"><Blocks bs={b.sol} /></div></section> : <Blocks key={i} bs={[b]} />))}</>
export function PrintPage({ n, doc }: { n: number; doc: string }) {
  const u = unit(n), d = DOCS.find(([k]) => k === doc) ?? DOCS[1], ls = LESSONS.filter((l) => l.unit === n), main = u.extra ? ls : [...core(ls), ...ls.filter((l) => l.extra)], es = EXERCISES.filter((e) => e.unit === n)
  useEffect(() => { document.documentElement.classList.add('printing'); const t = document.title; document.title = `${d[1]}: ${u.title}`; return () => { document.documentElement.classList.remove('printing'); document.title = t } }, [d, u])
  const parts: Record<string, () => ReactNode> = {
    course: () => main.map((l) => <section key={l.id} className="pl"><h1>{l.title}<small dir="ltr">{l.fr}</small></h1><Body bs={l.blocks} /></section>),
    summary: () => <><section><h1>ملخص الدرس</h1><Body bs={PART[n].summary} /></section><section className="pl"><h1>البيانات</h1><Body bs={PART[n].data} /></section><section className="pl"><h1>أهم الأفكار</h1><Body bs={PART[n].ideas} /></section><section className="pl"><h1>كل القوانين</h1><div className="pf">{FORMULAS.filter((f) => f.unit === n).map((f) => <div key={f.id}><b><Rich s={f.name} /></b><M t={f.tex} d /><small><Rich s={f.note} /></small></div>)}</div></section></>,
    exercises: () => <><section><h1>تطبيقات مباشرة</h1><Body bs={PART[n].apps} /></section>{es.map((e, i) => <section key={e.id} className={`px${i ? '' : ' pl'}`}><h1>{e.title}<small>{pts(e.pts)} نقاط{e.source && ` · ${e.source}`}</small></h1><Blocks bs={e.intro} /><ol className="steps">{e.steps.map((q, j) => <li key={j}><p className="q"><Rich s={q.q} /> <em>{pts(q.pts)} ن</em></p></li>)}</ol><h4>الحل</h4><ol className="steps">{e.steps.map((q, j) => <li key={j}><div className="sol"><Blocks bs={q.a} /></div></li>)}</ol></section>)}</>,
  }
  return <article className="prose print"><nav className="noprint"><a className="btn ghost" href={`#unit-${n}/videos`}>رجوع</a>{FRAMED ? <small>الطباعة لا تعمل داخل هذه المعاينة. افتح التطبيق في المتصفح لحفظ الصفحة PDF.</small> : <button className="btn" onClick={() => print()}>اطبع أو احفظ PDF</button>}</nav>
    <header className="cover" style={{ background: u.color }}><div><small>مجال · فيزياء البكالوريا · الوحدة {n} من {UNITS.length}</small><h1>{u.title}</h1><p>{d[1]}: {d[2]}</p></div><Art n={n} /></header>
    {parts[d[0]]()}
    <p className="pend">من تطبيق «مجال». محتوى مكتوب للتطبيق، وقد حُسبت أرقامه آليا. فيديوهات الوحدة في التطبيق، تبويب «فيديوهات و PDF».</p></article>
}
