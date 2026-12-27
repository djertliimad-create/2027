/** واجبات الأقسام: تظهر في صفحة الأستاذ والحساب */
import { useEffect, useState } from 'react'
import { titleOf } from '../lib/catalog'
import { classes, useAccount, type Class } from '../lib/account'
import { day, useStore } from '../lib/store'
import { Icon, Rich } from './bits'

/** واجبات أستاذ القسم، إن كان للتلميذ حساب وقسم */
export function useClasses() {
  const a = useAccount(), [cs, setCs] = useState<Class[]>()
  useEffect(() => { if (!a.user) { setCs(undefined); return } let on = true; classes().then((x) => on && setCs(x), () => on && setCs([])); return () => { on = false } }, [a.user?.id])
  return [cs, setCs] as const
}
export function Homework({ cs }: { cs: Class[] }) {
  const s = useStore(), now = day(), xs = cs.flatMap((c) => c.tasks.map((t) => ({ ...t, by: c.teacher, ok: t.ref.startsWith('ex-') ? !!s.marks[t.ref.slice(3)] || !!s.ex[t.ref.slice(3)] : !!s.done[t.ref.slice(7)] }))).filter((t) => titleOf(t.ref) && (!t.ok || t.due >= now)).sort((a, b) => +a.ok - +b.ok || (a.due < b.due ? -1 : 1)).slice(0, 8)
  if (!xs.length) return null
  return <section className="pane"><h2>واجبات أستاذك</h2><ul className="plan">{xs.map((t) => <li key={t.id} className={t.ok ? 'ok' : ''}><a href={`#${t.ref}`}><Icon n={t.ok ? 'check' : 'pen'} /><span><b><Rich s={titleOf(t.ref)!} /></b><small>{t.by && `${t.by} · `}{t.ok ? 'منجز' : t.due < now ? `فات موعده (${dm(t.due)})` : `قبل ${dm(t.due)}`}{t.note && ` · ${t.note}`}</small></span></a></li>)}</ul></section>
}
export const dm = (d: string) => `${+d.slice(8)}/${+d.slice(5, 7)}`
