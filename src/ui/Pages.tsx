import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { unit } from '../content/units'
import type { Block } from '../lib/content'
import { clear, paginate, type Page } from '../lib/paginate'
import { set, useStore } from '../lib/store'
import { Sections } from './Sheet'

const ZOOM = [0.8, 0.9, 1, 1.12, 1.25]
/** الدرس على أوراق A4 بيضاء: إطار وشريط عنوان ورقم على كل ورقة، كما في الملخصات المطبوعة */
export function Pages({ n, tag, title, fr, bs, print, body }: { n: number; tag: string; title: string; fr?: string; bs: Block[]; print: string; body?: (bs: Block[]) => ReactNode }) {
  const u = unit(n), z = Math.max(0, Math.min(ZOOM.length - 1, useStore().zoom ?? 2)), box = useRef<HTMLDivElement>(null), flow = useRef<HTMLElement>(null), [avail, setAvail] = useState(0), [count, setCount] = useState(1)
  const last = useRef(0), small = avail < 700, W = Math.round((small ? 560 : 900) / ZOOM[z]), s = avail / W || 1, m = small ? 10 : 22, H = Math.round(W * 1.4142)
  const pg: Page = { H, gap: small ? 26 : 30, top: m + 40, bot: m + 40, pad: 10 }
  const run = useCallback(() => { const f = flow.current; if (!f || !avail) return; setCount(paginate(f, f.getBoundingClientRect().width / f.offsetWidth, pg)); last.current = f.offsetHeight }, [avail, W, bs]) // eslint-disable-line
  useLayoutEffect(() => { const f = () => setAvail(box.current!.clientWidth), o = new ResizeObserver(f); f(); o.observe(box.current!); return () => o.disconnect() }, [])
  useLayoutEffect(run, [run])
  // وصول الخط أو فتح برهان وغلقه يغير الارتفاع: نعيد التوزيع
  useEffect(() => { const e = flow.current!, o = new ResizeObserver(() => { if (Math.abs(e.offsetHeight - last.current) > 1) run() }); o.observe(e); document.fonts.addEventListener('loadingdone', run); return () => { o.disconnect(); document.fonts.removeEventListener('loadingdone', run) } }, [run])
  // الطباعة من المتصفح: يوزع المتصفح المحتوى على ورق الطابعة، ثم نعيد توزيعنا
  useEffect(() => { const on = () => clear(flow.current!); addEventListener('beforeprint', on); addEventListener('afterprint', run); return () => { removeEventListener('beforeprint', on); removeEventListener('afterprint', run) } }, [run])
  const total = count * (H + pg.gap) - pg.gap, ps = Array.from({ length: count }, (_, i) => i), at = (i: number) => i * (H + pg.gap)
  return <div className={`a4box${small ? (W < 520 ? ' sm' : ' sm beside') : ''}`} ref={box} style={{ '--uc': u.color, '--us': u.stage, '--ud': u.deep, '--m': `${m}px` } as CSSProperties}>
    <div className="ptools"><span>{count === 1 ? 'ورقة واحدة' : count === 2 ? 'ورقتان' : `${count} ${count <= 10 ? 'أوراق' : 'ورقة'}`}</span><span className="pz" role="group" aria-label="حجم الخط"><button onClick={() => set({ zoom: z - 1 })} disabled={z === 0} aria-label="صغّر الخط">أ−</button><button onClick={() => set({ zoom: z + 1 })} disabled={z === ZOOM.length - 1} aria-label="كبّر الخط">أ+</button></span><a href={`#print-${n}/${print}`}>نسخة PDF</a></div>
    <div className="a4" style={{ height: total * s }}><div className="a4in" style={{ width: W, height: total, transform: `scale(${s})` }}>
      {ps.map((i) => <div key={i} className="pg" style={{ top: at(i), height: H }} />)}
      <article className="prose sheet flow" ref={flow}><header style={{ paddingTop: pg.top }}><div className="sh-t"><h1>{title}</h1>{fr && <p dir="ltr" lang="fr">{fr}</p>}</div></header><Sections bs={bs} body={body} /></article>
      {ps.map((i) => <div key={i} className="pc" aria-hidden="true">
        <div className="ph" style={{ top: at(i), height: pg.top }}><p><b dir="ltr">{i + 1}/{count}</b><span>الوحدة {u.n}: {u.title}</span><i dir="ltr">BAC</i></p></div>
        <div className="pf0" style={{ top: at(i) + H - pg.bot + 8, height: pg.bot - 8 }}><p><span>المسار الصحيح · العلوم الفيزيائية</span><span>{tag}</span></p></div>
        {i + 1 < count && <div className="pgap" style={{ top: at(i) + H, height: pg.gap }} />}
        <div className="pfr" style={{ top: at(i), height: H }} /></div>)}
    </div></div>
  </div>
}
