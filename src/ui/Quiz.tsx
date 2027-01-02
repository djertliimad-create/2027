import { useMemo, useState } from 'react'
import type { Keyed } from '../lib/blocks'
import { answered, set, studied, useStore } from '../lib/store'
import { speech } from '../lib/speak'
import { Icon, Rich } from './bits'

export const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[b[i], b[j]] = [b[j], b[i]] } return b }
/** سؤال واحد: يجيب، فيرى الصواب وسببه. الخطأ يُحفظ في كراس الأخطاء */
export function Ask({ q, label, next }: { q: Keyed; label: string; next: (good: boolean) => void }) {
  const [pick, setPick] = useState<string | null>(null), opts = useMemo(() => shuffle([q.right, ...q.wrong]), [q])
  return <><p className="q"><Rich s={q.q} /></p>
    <div className="opts">{opts.map((o) => <button key={o} aria-label={o.includes('$') ? speech(o) : undefined} disabled={pick !== null} className={pick === null ? '' : o === q.right ? 'right' : o === pick ? 'wrong' : 'dim'} onClick={() => { setPick(o); answered(q.k, o === q.right); studied('q') }}><span><Rich s={o} /></span>{pick !== null && o === q.right && <Icon n="check" />}{pick === o && o !== q.right && <Icon n="close" />}</button>)}</div>
    {pick !== null && <div className="why" role="status"><p><b>{pick === q.right ? 'صحيح. ' : 'غير صحيح. '}</b><Rich s={q.why} />{pick !== q.right && <small className="kept"> حُفظ في <a href="#errors">كراس الأخطاء</a>.</small>}</p><button className="btn" onClick={() => next(pick === q.right)}>{label}</button></div>}</>
}
export function Quiz({ id, qs }: { id: string; qs: Keyed[] }) {
  const [round, setRound] = useState(0), [i, setI] = useState(0), [ok, setOk] = useState(0), best = useStore().quiz[id]
  const set_ = useMemo(() => shuffle(qs).slice(0, 8), [qs.length, id, round]) // eslint-disable-line
  const q = set_[i], n = set_.length
  if (!q) { const pc = Math.round((100 * ok) / n); return <div className="quiz end"><b dir="ltr">{ok} / {n}</b><p>{pc === 100 ? 'ممتاز، إجابات كاملة.' : pc >= 60 ? 'جيد. راجع الشروح ثم أعد المحاولة لبلوغ العلامة الكاملة.' : 'عد إلى الدرس ثم حاول من جديد.'}{best !== undefined && ` أفضل نتيجة: ${best}%`}</p><div className="acts"><button className="btn" onClick={() => { setRound(round + 1); setI(0); setOk(0) }}>أعد الاختبار</button><a className="btn ghost" href="#mix">تدريب مختلط</a></div></div> }
  const next = (good: boolean) => { const all = ok + (good ? 1 : 0); setOk(all); setI(i + 1); if (i + 1 === n) set((s) => ({ quiz: { ...s.quiz, [id]: Math.max(s.quiz[id] ?? 0, Math.round((100 * all) / n)) } })) }
  return <div className="quiz"><small>السؤال {i + 1} من {n}</small><Ask key={q.k} q={q} label={i + 1 === n ? 'النتيجة' : 'السؤال التالي'} next={next} /></div>
}
