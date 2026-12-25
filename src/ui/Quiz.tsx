import { useMemo, useState } from 'react'
import type { Question } from '../lib/content'
import { set, useStore } from '../lib/store'
import { Icon, Rich } from './bits'

const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[b[i], b[j]] = [b[j], b[i]] } return b }
export function Quiz({ id, qs }: { id: string; qs: Question[] }) {
  const [round, setRound] = useState(0), [i, setI] = useState(0), [pick, setPick] = useState<string | null>(null), [ok, setOk] = useState(0), best = useStore().quiz[id]
  const set_ = useMemo(() => shuffle(qs).slice(0, 8).map((q) => ({ ...q, opts: shuffle([q.right, ...q.wrong]) })), [qs.length, id, round]) // eslint-disable-line
  const q = set_[i], n = set_.length
  if (!q) { const pc = Math.round((100 * ok) / n); return <div className="quiz end"><b>{ok} / {n}</b><p>{pc === 100 ? 'ممتاز، إجابات كاملة.' : pc >= 60 ? 'جيد. راجع الشروح ثم أعد المحاولة لبلوغ العلامة الكاملة.' : 'عد إلى الدرس ثم حاول من جديد.'}{best !== undefined && ` أفضل نتيجة: ${best}%`}</p><button className="btn" onClick={() => { setRound(round + 1); setI(0); setOk(0); setPick(null) }}>أعد الاختبار</button></div> }
  const next = () => { const good = ok; setPick(null); setI(i + 1); if (i + 1 === n) set((s) => ({ quiz: { ...s.quiz, [id]: Math.max(s.quiz[id] ?? 0, Math.round((100 * good) / n)) } })) }
  return <div className="quiz"><small>السؤال {i + 1} من {n}</small><p className="q"><Rich s={q.q} /></p>
    <div className="opts">{q.opts.map((o) => <button key={o} disabled={pick !== null} className={pick === null ? '' : o === q.right ? 'right' : o === pick ? 'wrong' : 'dim'} onClick={() => { setPick(o); if (o === q.right) setOk(ok + 1) }}><span><Rich s={o} /></span>{pick !== null && o === q.right && <Icon n="check" />}{pick === o && o !== q.right && <Icon n="close" />}</button>)}</div>
    {pick !== null && <div className="why" role="status"><p><b>{pick === q.right ? 'صحيح. ' : 'غير صحيح. '}</b><Rich s={q.why} /></p><button className="btn" onClick={next}>{i + 1 === n ? 'النتيجة' : 'السؤال التالي'}</button></div>}</div>
}
