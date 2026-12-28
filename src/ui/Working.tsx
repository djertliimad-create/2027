/** سطر من الحساب المكتوب: الصيغة ثم التعويض ثم النتيجة، والتحقق بطريقة ثانية */
import { useLayoutEffect, useRef } from 'react'
import { fmt, nz } from '../lib/format'
import { gap, mid, num, type Check, type Step } from '../lib/num'
import { Icon, M, Rich, Txt } from './bits'

export const U = (u?: string) => (!u ? '' : /[\u0600-\u06ff]/.test(u) ? `\\ ${u.startsWith('\\') ? u : `\\text{${u}}`}` : u === '^\\circ' ? '^\\circ' : u === '\\%' ? '\\,\\%' : `\\,\\mathrm{${u}}`)
export const val = (x: Step, sig: number) => (x.int ? mid : num)(nz(x.v, x.ref ?? 0), Math.max(sig, x.sig ?? 0))
/** أقواس بحجم ثابت بدل المتمددة، حتى ينكسر التعويض الطويل عند علامة العملية */
const loose = (n: string) => n.replace(/\\left(?=[([|])/g, '\\Bigl').replace(/\\right(?=[)\]|])/g, '\\Bigr')
/** ما لا ينكسر (جذر أو كسر طويل) يصغر خطه حتى يسعه السطر كاملا */
export function useFit(dep: unknown) {
  const box = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = box.current; if (!el) return
    const run = () => { const xs = [...el.querySelectorAll<HTMLElement>('.math')]; xs.forEach((x) => { x.style.fontSize = '' }); xs.map((x) => { const w = x.clientWidth, m = w && Math.max(0, ...[...x.querySelectorAll<HTMLElement>('.katex-base')].map((b) => b.offsetWidth)); return m > w - 4 ? Math.max(0.55, (w - 5) / m) : 0 }).forEach((k, i) => { if (k) xs[i].style.fontSize = `${(1.02 * k).toFixed(3)}em` }) }
    let w = el.clientWidth; run(); const o = new ResizeObserver(() => { if (el.clientWidth !== w) { w = el.clientWidth; run() } }); o.observe(el); return () => o.disconnect()
  }, [dep])
  return box
}
export const Line = ({ x, sig, rich }: { x: Step; sig: number; rich?: boolean }) => <li className={x.key ? 'key' : undefined}>{x.t && <p>{rich ? <Rich s={x.t} /> : <Txt s={x.t} />}</p>}<div className="cl" dir="ltr"><M t={x.f} d />{x.n && <M t={`=${loose(x.n)}`} d />}<div className="res"><M t={`=${val(x, sig)}${U(x.u)}`} d />{x.to && nz(x.v, x.ref ?? 0) !== 0 && <M t={`=${num(x.v * x.to[0], Math.max(sig, x.sig ?? 0))}${U(x.to[1])}`} d />}</div></div></li>
const pct = (g: number) => (g < 1e-3 ? 'أقل من 0,001%' : `${fmt(+g.toPrecision(2), 2)}%`)
export const Test = ({ c, sig, rich }: { c: Check; sig: number; rich?: boolean }) => {
  const g = gap(c), v = (x: number) => (!c.u && Number.isInteger(+x.toFixed(9)) ? mid : num)(nz(x, c.ref ?? 0), sig + 2) + U(c.u), ok = g < 0.05
  return <li className={ok ? 'ok' : 'diff'}><p><Icon n={ok ? 'check' : 'chart'} s={16} /> {rich ? <span><Rich s={c.t} /></span> : <Txt s={c.t} />}</p><div className="cl" dir="ltr"><M t={`${c.a[0]}=${v(c.a[1])}`} d /><M t={`${c.b[0]}=${v(c.b[1])}`} d /></div><small>الفرق بين الطريقتين: <b>{pct(g)}</b>{c.why && !ok && <>. <Txt s={c.why} /></>}</small></li>
}
