import { useEffect, type ReactNode } from 'react'
import { UNITS, unit } from '../content/units'
import { EXERCISES, FORMULAS, LESSONS, PART, core, type Block } from '../lib/content'
import { Art, Blocks, Icon, M, Rich } from '../ui/bits'
import { DOCS } from '../ui/docs'
import { opened, useSub } from '../lib/free'
import { appKey } from '../lib/ideas'
import { useStore } from '../lib/store'
import { IdeaBlocks } from '../ui/Ideas'
import { Paper, Sections } from '../ui/Sheet'

/** داخل إطار معزول يتجاهل المتصفح أمر الطباعة */
const FRAMED = window.self !== window.top
const pts = (v: number) => String(+v.toFixed(2)).replace('.', ',')
/** الصفحة المطبوعة: ما هو مفتوح للقارئ يُطبع كاملا، ولا شيء يحتاج إلى نقر */
const Body = ({ bs, open = () => true }: { bs: Block[]; open?: (b: Block) => boolean }) => <>{bs.map((b, i) => (b.t === 'app' ? <section key={i} className="app"><h3><Rich s={b.s} /></h3><Blocks bs={b.blocks} />{open(b) && <><h4>الحل</h4><div className="sol"><Blocks bs={b.sol} /></div></>}</section> : <Blocks key={i} bs={[b]} />))}</>
export function PrintPage({ n, doc }: { n: number; doc: string }) {
  const u = unit(n), d = DOCS.find(([k]) => k === doc) ?? DOCS[1], ls = LESSONS.filter((l) => l.unit === n), main = u.extra ? ls : [...core(ls), ...ls.filter((l) => l.extra)], es = EXERCISES.filter((e) => e.unit === n), s = useStore(), sub = useSub(), can = (k: string) => sub || opened(s, k)
  useEffect(() => { document.documentElement.classList.add('printing'); const t = document.title; document.title = `${d[1]}: ${u.title}`; return () => { document.documentElement.classList.remove('printing'); document.title = t } }, [d, u])
  const page = (title: string, tag: string, children: ReactNode, fr?: string) => <Paper key={title} n={n} tag={tag} title={title} fr={fr}>{children}</Paper>, text = (bs: Block[]) => <Sections ids={false} bs={bs} body={(x) => <Body bs={x} open={(b) => can(appKey(n, b))} />} />
  const parts: Record<string, () => ReactNode> = {
    course: () => main.map((l, i) => page(l.title, `الدرس ${i + 1} من ${main.length}`, text(l.blocks), l.fr)),
    summary: () => <>{page('ملخص الدرس', u.kind, text(PART[n].summary), u.fr)}{page('البيانات والرسوم', u.kind, text(PART[n].data))}{page('أهم الأفكار', u.kind, <Sections ids={false} bs={PART[n].ideas} body={(x) => <IdeaBlocks n={n} bs={x} />} />)}{page('كل القوانين', u.kind, <section className="sb"><div className="pf">{FORMULAS.filter((f) => f.unit === n).map((f) => <div key={f.id}><b><Rich s={f.name} /></b><M t={f.tex} d /><small><Rich s={f.note} /></small></div>)}</div></section>)}</>,
    exercises: () => <>{page('تطبيقات مباشرة', u.kind, text(PART[n].apps))}{page('تمارين محلولة بسلم التنقيط', `${es.length} تمرينا`, es.map((e, i) => <section key={e.id} className="px"><h2><i>{i + 1}</i><span>{e.title}<small>{pts(e.pts)} نقاط{e.source && ` · ${e.source}`}</small></span></h2><div className="sb"><Blocks bs={e.intro} /><ol className="steps">{e.steps.map((q, j) => <li key={j}><p className="q"><Rich s={q.q} /> <em>{pts(q.pts)} ن</em></p></li>)}</ol>{can(`ex-${e.id}`) && <><h4>الحل</h4><ol className="steps">{e.steps.map((q, j) => <li key={j}><div className="sol"><Blocks bs={q.a} /></div></li>)}</ol></>}</div></section>))}</>,
  }
  return <div className="print"><nav className="noprint"><a className="btn ghost" href={`#unit-${n}/videos`}>رجوع</a>{FRAMED ? <small>الطباعة لا تعمل داخل هذه المعاينة. افتح التطبيق في المتصفح لحفظ الصفحة PDF.</small> : <button className="btn" onClick={() => print()}>اطبع أو احفظ PDF</button>}</nav>
    {!sub && d[0] !== 'course' && <p className="freebar noprint"><Icon n="lock" s={20} /><span>{d[0] === 'summary' ? 'في هذه النسخة عناوين الأفكار فقط. شرحها وبراهينها للمشتركين.' : 'هذه النسخة أسئلة دون حلول: مناسبة للتدريب. الحلول وسلمها للمشتركين.'}</span><a className="more" href="#subscribe">اشترك لفتح الكل</a></p>}
    <header className="cover" style={{ background: u.color }}><div><small>المسار الصحيح · فيزياء البكالوريا · الوحدة {n} من {UNITS.length}</small><h1>{u.title}</h1><p>{d[1]}: {d[2]}</p></div><Art n={n} /></header>
    {parts[d[0]]()}
    <p className="pend">من تطبيق «المسار الصحيح». محتوى مكتوب للتطبيق، وقد حُسبت أرقامه آليا. فيديوهات الوحدة في التطبيق، تبويب «فيديوهات و PDF».</p></div>
}
