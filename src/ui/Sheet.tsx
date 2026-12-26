import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { unit } from '../content/units'
import type { Block } from '../lib/content'
import { Blocks, Icon, Rich, slug } from './bits'

/** عنوان مرقم في المصدر: «1. …» أو «I. …» */
const NUM = /^(\d+|[IVX]+)\.\s+/
export interface Head { id: string; n: string; s: string }
/** عناوين الأقسام مع أرقامها: أرقام المصدر إن وُجدت، وإلا ترقيم تلقائي */
export function heads(bs: Block[]): Head[] {
  const given = bs.some((b) => b.t === 'h' && NUM.test(b.s)); let k = 0
  return bs.flatMap((b, i) => (b.t === 'h' ? [{ id: slug(i), n: given ? (NUM.exec(b.s)?.[1] ?? '') : String(++k), s: b.s.replace(NUM, '') }] : []))
}
/** الورقة نفسها: شريط الوحدة، ثم العنوان، ثم المحتوى، ثم شريط سفلي */
export function Paper({ n, tag, title, fr, link, children }: { n: number; tag: string; title: string; fr?: string; link?: ReactNode; children: ReactNode }) {
  const u = unit(n)
  return <article className="prose sheet" style={{ '--uc': u.color, '--us': u.stage, '--ud': u.deep } as CSSProperties}>
    <header><p className="sh-u"><span>الوحدة {u.n}: {u.title}</span><b>{tag}</b></p><div className="sh-t"><h1>{title}</h1>{fr && <p dir="ltr" lang="fr">{fr}</p>}</div>{u.extra && <p className="sh-x">وحدة للتوسع لشعبتي رياضيات وتقني رياضي</p>}</header>
    {children}
    <footer className="sh-f"><span>المسار الصحيح · العلوم الفيزيائية · السنة الثالثة ثانوي</span>{link}</footer>
  </article>
}
/** الأقسام مرقمة ومكتوبة كاملة، كل قسم بشريط عنوانه */
export function Sections({ bs, body = (x) => <Blocks bs={x} />, ids = true }: { bs: Block[]; body?: (bs: Block[]) => ReactNode; /** في النسخة المطبوعة عدة أوراق معا، فلا تُكرر المعرّفات */ ids?: boolean }) {
  const hs = heads(bs), at = bs.flatMap((b, i) => (b.t === 'h' ? [i] : [])), intro = bs.slice(0, at[0] ?? bs.length)
  return <>{intro.length > 0 && <section className="sb">{body(intro)}</section>}
    {at.map((i, k) => <section key={i}><h2 id={ids ? hs[k].id : undefined}>{hs[k].n && <i>{hs[k].n}</i>}<span><Rich s={hs[k].s} /></span></h2><div className="sb">{body(bs.slice(i + 1, at[k + 1] ?? bs.length))}</div></section>)}</>
}
export const Sheet = ({ bs, print, body, ...p }: { n: number; tag: string; title: string; fr?: string; bs: Block[]; print: string; body?: (bs: Block[]) => ReactNode }) => <Paper {...p} link={<a href={`#print-${p.n}/${print}`}>نسخة للطباعة PDF</a>}><Sections bs={bs} body={body} /></Paper>
export const jump = (id: string) => (e: React.MouseEvent) => { e.currentTarget.closest('details')?.removeAttribute('open'); document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }) }
export const HeadList = ({ hs }: { hs: Head[] }) => <ol>{hs.map((h) => <li key={h.id}><button onClick={jump(h.id)}>{h.n && <i>{h.n}</i>}<span><Rich s={h.s} /></span></button></li>)}</ol>
/** المحتوى: عمود ثابت على الشاشة الواسعة، وقائمة مطوية على الهاتف */
export const Contents = ({ label, children }: { label: string; children: ReactNode }) => <><nav className="outline" aria-label="المحتوى">{children}</nav><details className="toc"><summary><Icon n="list" s={18} /><span>{label}</span></summary><nav aria-label="المحتوى">{children}</nav></details></>
/** لا يُحمّل المشهد الثلاثي الأبعاد إلا عند الاقتراب منه */
export function Near({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null), [on, setOn] = useState(false)
  useEffect(() => { const io = new IntersectionObserver(([x]) => { if (x.isIntersecting) { setOn(true); io.disconnect() } }, { rootMargin: '500px' }); io.observe(ref.current!); return () => io.disconnect() }, [])
  return <div ref={ref} className={on ? undefined : 'far'}>{on && children}</div>
}
