import { unit } from '../content/units'
import { UNIT_HUES } from '../lib/look'
import { useStore } from '../lib/store'
import { MAIN } from '../sims/calc'
import { SIMS } from '../sims/defs'
import type { SimDef } from '../sims/types'
import { Extra, Frame, Icon, M } from '../ui/bits'

declare global { interface Window { /** صور مدمجة في نسخة الملف الواحد */ majalImages?: Record<string, string> } }
export const LabCard = ({ d, named }: { d: SimDef; named?: boolean }) => { const s = useStore(), u = unit(d.unit); return <a className="labcard" href={`#lab-${d.id}`}><Frame name={<><Icon n="cube" s={15} /> <bdi dir="ltr" lang="fr">{d.fr}</bdi></>} pill={s.labs[d.id] ? 'جرّبته' : undefined} style={{ '--c': UNIT_HUES[d.unit - 1][1] } as React.CSSProperties}><img src={window.majalImages?.[d.id] ?? `./labs/${d.id}.webp`} alt="" loading="lazy" width="640" height="420" /><h3>{named && <small>{u.short}</small>}{d.title}{d.extra && <> <Extra /></>}</h3><M t={MAIN[d.id]} d /></Frame></a> }
export function Labs() {
  const s = useStore(), xs = SIMS.filter((d) => unit(d.unit).streams.includes(s.stream)).sort((a, b) => +!!a.extra - +!!b.extra || a.unit - b.unit)
  return <><header className="top"><h1>المخبر ثلاثي الأبعاد</h1><p>غيّر المقادير بيدك وراقب المشهد والمنحنى معا. {xs.length} مخبرا.</p></header>
    <div className="grid labs">{xs.map((d) => <LabCard key={d.id} d={d} named />)}</div>
    <p className="aside">أرسل لك أستاذك محاكاة أنشأها؟ <a href="#sim">افتحها هنا</a></p>
    {!unit(7).streams.includes(s.stream) && <p className="aside">مخابر «التطورات المهتزة» تظهر لشعبتي رياضيات وتقني رياضي. غيّر الشعبة من الصفحة الرئيسية لفتحها.</p>}</>
}
