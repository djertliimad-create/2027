/** سطور التمارين: العنوان والمصدر والمستوى والنقاط */
import { unit } from '../content/units'
import type { ExMeta } from '../lib/catalog'
import { useStore } from '../lib/store'
import { Extra, Icon } from './bits'

export const ExRow = ({ e }: { e: ExMeta }) => { const s = useStore(); return <a className="row" href={`#ex-${e.id}`}><i className="dot" style={{ background: unit(e.unit).color }}>{s.ex[e.id] ? <Icon n="check" s={16} /> : null}</i><span><b>{e.title}{e.extra && <> <Extra /></>}</b><small>{e.source || unit(e.unit).short} · {['سهل', 'متوسط', 'صعب'][e.level - 1]}{s.marks[e.id] && ` · علامتك ${Math.round(s.marks[e.id].m * 100)}%`}</small></span><em>{String(e.pts).replace('.', ',')} ن</em></a> }
/** التمارين مجموعة حسب مصدرها أو طريقتها، بالترتيب الذي وردت به */
export const ExGroups = ({ xs, first = 'تمارين أصلية' }: { xs: ExMeta[]; first?: string }) => { const gs = [...new Set(xs.map((e) => e.group))]; return <>{gs.map((g) => <section key={g} className="exgroup">{gs.length > 1 && <h3>{g || first}</h3>}<div className="rows">{xs.filter((e) => e.group === g).map((e) => <ExRow key={e.id} e={e} />)}</div></section>)}</> }
