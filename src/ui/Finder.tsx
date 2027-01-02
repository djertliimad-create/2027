import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { unit } from '../content/units'
import { LESSONS, forStream } from '../lib/catalog'
import { go } from '../lib/route'
import { useFull } from '../lib/free'
import { KINDS, content, search } from '../lib/search'
import { useStore } from '../lib/store'
import { useEngine } from '../lib/tutor'
import { askAbout } from '../pages/Search'
import { link } from './SearchBox'
import { Icon, Rich } from './bits'

/** بحث سريع بنفس محرك صفحة البحث */
export function Finder({ close }: { close: () => void }) {
  const s = useStore(), e = useEngine(), [q, setQ] = useState(''), [k, setK] = useState(0), ref = useRef<HTMLDialogElement>(null), dq = useDeferredValue(q.trim())
  useEffect(() => { ref.current!.showModal(); const t = setTimeout(content, 60); return () => clearTimeout(t) }, [])
  const full = useFull(), hits = useMemo(() => (dq ? search(dq, { stream: s.stream, typing: true, n: 7 }).hits : []), [dq, s.stream, full]), out = (f: () => void) => () => { close(); f() }
  const rows = dq ? [...hits.map((h) => ({ id: h.d.ref, t: h.d.title, x: h.d.kind === 'lesson' && h.d.ref.includes('/') ? h.d.sub : h.d.unit && h.d.kind !== 'page' ? unit(h.d.unit).short : '', k: KINDS[h.d.kind], i: '', f: out(() => go(h.d.ref)) })), { id: '+all', t: hits.length ? 'كل النتائج' : 'افتح صفحة البحث', x: '', k: '', i: 'search', f: out(() => go(link(dq))) }, ...(e === 'server' || e === 'sample' ? [{ id: '+ask', t: 'اسأل الأستاذ عن هذا', x: '', k: '', i: 'coach', f: out(() => askAbout(dq)) }] : [])]
    : forStream(LESSONS, s.stream).slice(0, 8).map((l) => ({ id: l.id, t: l.title, x: l.fr, k: 'درس', i: '', f: out(() => go(`lesson-${l.id}`)) }))
  return <dialog ref={ref} className="finder" onClose={close} onClick={(x) => x.target === ref.current && close()}><div><label className="srow"><Icon n="search" /><input id="finder" autoFocus placeholder="فكرة، قانون، رمز، أو كلمة بالفرنسية" aria-label="بحث" value={q} onChange={(x) => { setQ(x.target.value); setK(0) }} onKeyDown={(x) => { if (x.key === 'ArrowDown') { x.preventDefault(); setK(Math.min(rows.length - 1, k + 1)) } if (x.key === 'ArrowUp') { x.preventDefault(); setK(Math.max(0, k - 1)) } if (x.key === 'Enter') { x.preventDefault(); rows[k]?.f() } }} /></label>
    {rows.map((a, i) => <button key={a.id} className={i === k ? 'on' : ''} onClick={a.f} onPointerMove={() => setK(i)}>{a.i && <Icon n={a.i} s={18} />}<b><Rich s={a.t} /></b><small dir="auto">{a.x}</small><em>{a.k}</em></button>)}</div></dialog>
}
