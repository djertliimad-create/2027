import { count, listsFor, prof, rank } from '../lib/profs'
import { useStore } from '../lib/store'
import { Icon } from './bits'

/** أساتذة الوحدة: من اختارهم التلميذ أولا، ثم الأكثر فيديوهات فيها */
export function ProfsStrip({ n }: { n?: number }) {
  const s = useStore(), mine = (s.profs ?? []).flatMap((id) => prof(id) ?? []), top = rank({ u: n }, n ? 'many' : 'fans').map((x) => x.p).filter((p) => !mine.includes(p))
  return <nav className="pstrip" aria-label="الأساتذة"><b>اختر أستاذك</b>{[...mine, ...top.slice(0, Math.max(0, 4 - mine.length))].map((p) => <a key={p.id} href={`#profs/${p.id}`}>{mine.includes(p) && <Icon n="star" s={15} />}{p.name}{n && listsFor(p, { u: n }).length > 0 && <small>{count(listsFor(p, { u: n }))}</small>}</a>)}<a className="all" href={n ? `#profs/u${n}` : '#profs'}>كل الأساتذة</a></nav>
}
