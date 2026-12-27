import { FIGS } from '../figures/registry'
import type { Fig } from '../lib/blocks'
import { Rich } from './bits'

/** رسم توضيحي أصلي: شرحه، ثم ما نقرأه منه */
export function Figure({ id, cap, more = [] }: { id: string; cap: string; more?: string[] }) {
  const f = FIGS[id]; if (!f) return null
  return <figure className="fig"><svg viewBox={`0 0 ${f.w} ${f.h}`} direction="ltr" role="img" aria-label={cap.replace(/\\(?:mathrm|dfrac|frac|vec)|[$*\\{}]/g, '')}>{f.el()}</svg>{(cap || more.length > 0) && <figcaption>{cap && <p><Rich s={cap} /></p>}{more.length > 0 && <ul>{more.map((x) => <li key={x}><Rich s={x} /></li>)}</ul>}</figcaption>}</figure>
}
export const Figures = ({ xs }: { xs: Fig[] }) => <div className={`figs n${Math.min(xs.length, 4)}${xs.length === 4 ? ' q' : ''}`}>{xs.map((x) => <Figure key={x.id} {...x} />)}</div>
