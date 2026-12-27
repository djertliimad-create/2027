import { lazy, useState } from 'react'
import { STREAMS, unit } from '../content/units'
import { CHECK, READ, TIPS, calendar, dueCards, dueErrs, isDone, levels, makePlan, mins, perPoint, phases, plural, rhythm, suggest, total, type Item } from '../lib/coach'
import { EXERCISES, LESSONS, titleOf } from '../lib/catalog'
import { day, daysTo, get, set, useStore, type Day } from '../lib/store'
import { recent } from '../lib/tutor'
import { Icon, Rich } from '../ui/bits'
import { Homework, useClasses } from '../ui/Homework'

const Chat = lazy(() => import('../ui/Chat').then((m) => ({ default: m.Chat })))
const num = (v: number) => String(+v.toFixed(1)).replace('.', ',')
const TABS = [['', 'اليوم'], ['ask', 'اسأل الأستاذ'], ['time', 'تنظيم الوقت']] as const
export function CoachPage({ tab, id }: { tab?: string; id?: string }) {
  const s = useStore(), t = TABS.find(([k]) => k === tab)?.[0] ?? ''
  return <><header className={`top coachtop${t === 'ask' ? ' intalk' : ''}`}><h1>{s.role === 'teacher' ? 'مساعدك في التحضير' : s.name ? `أهلا ${s.name}، هذا أستاذك` : 'أستاذك المرافق'}</h1><p>{s.role === 'teacher' ? 'يقرأ دروس التطبيق وتمارينه قبل الجواب: مذكرات، أسئلة جديدة بحلها وسلمها، وبحث في الويب بالمصادر.' : 'يعرف ما أنجزته وما ضاعت فيه نقاطك، فيعطيك عمل اليوم، ويدربك بالوقت، ويجيب عن أسئلتك.'}</p>
    <nav className="seg wide" aria-label="أقسام الأستاذ">{TABS.map(([k, l]) => <a key={k} href={k ? `#coach/${k}` : '#coach'} className={t === k ? 'on' : ''} aria-current={t === k ? 'page' : undefined}>{l}</a>)}</nav></header>
    {t === 'ask' ? <AskTab id={id} /> : t === 'time' ? <TimeTab /> : <Today />}</>
}
function AskTab({ id = '' }: { id?: string }) {
  const past = recent().filter((r) => r && r !== id).slice(0, 6)
  return <div className="asktab"><Chat key={id} id={id} />{(past.length > 0 || id) && <aside><h2>محادثاتك</h2>{id && <a href="#coach/ask">محادثة عامة</a>}{past.map((r) => <a key={r} href={`#coach/ask/${r}`}><Rich s={titleOf(r) ?? r} /></a>)}</aside>}</div>
}
const ICON = { cards: 'cards', errs: 'again', lesson: 'book', ex: 'pen', exam: 'clock' }, LABEL = { cards: 'مراجعة', errs: 'كراس الأخطاء', lesson: 'درس', ex: 'تمرين بالوقت', exam: 'امتحان كامل' }
const name = (x: Item) => (x.k === 'cards' ? 'بطاقات القوانين المستحقة' : x.k === 'errs' ? 'أسئلة أخطأت فيها حان وقت إعادتها' : x.k === 'exam' ? 'موضوع تجريبي كامل' : titleOf(`${x.k}-${x.id}`) ?? '')
function Today() {
  const s = useStore(), now = day(), [cs] = useClasses(), p = s.plan?.day === now && s.plan.stream === s.stream ? s.plan : undefined, all = p?.items.reduce((a, x) => a + x.min, 0) ?? 0, ok = p?.items.filter((x) => isDone(x, s, now)).length ?? 0, r = rhythm(s), lv = levels(s), left = daysTo(s.examDate)
  const make = (m: number) => set({ plan: makePlan(get(), m, now) }), weak = lv.filter((l) => l.started).sort((a, b) => a.v - b.v)[0]
  return <div className="coach"><div>
    <section className="pane"><h2>خطة اليوم</h2><p className="muted">كم من الوقت عندك اليوم للفيزياء؟</p><div className="chips" role="group" aria-label="وقت اليوم">{[30, 60, 90, 120, total(s.stream)].map((m) => <button key={m} aria-pressed={p?.mins === m} className={p?.mins === m ? 'on' : ''} onClick={() => make(m)}>{m === 60 ? 'ساعة' : m === 90 ? 'ساعة ونصف' : m === 120 ? 'ساعتان' : m > 120 ? 'نصف يوم' : `${m} دقيقة`}</button>)}</div>
      {p && <><ul className="plan">{p.items.map((x) => { const d = isDone(x, s, now); return <li key={x.k + x.id} className={d ? 'ok' : ''}><a href={x.k === 'exam' ? '#exam' : x.k === 'cards' ? '#review' : x.k === 'errs' ? '#errors' : `#${x.k}-${x.id}`}><Icon n={d ? 'check' : ICON[x.k]} /><span><b><Rich s={name(x)} /></b><small>{LABEL[x.k]}{x.k === 'lesson' && ` · ${unit(LESSONS.find((l) => l.id === x.id)!.unit).short}`}{x.k === 'ex' && ` · ${unit(EXERCISES.find((l) => l.id === x.id)!.unit).short}`}</small></span><em>{x.min} د</em></a></li> })}</ul>
        <p className="muted">{ok === p.items.length ? 'أنهيت عمل اليوم. غدا خطة جديدة.' : `${mins(all)} في المجموع. خذ 5 دقائق راحة بعد كل 40 دقيقة عمل.`}</p></>}</section>
    {cs && <Homework cs={cs} />}
    <Days />
    <section className="pane"><h2>إيقاعك</h2><p>{r.left === 0 ? `أنهيت كل الدروس. ${left > 0 ? `بقي ${plural(left, 'يوم', 'يومان', 'أيام')} للامتحان: ` : ''}ركز على المواضيع الكاملة بالوقت.` : left <= 0 ? 'موعد الامتحان المسجل قد مضى. عدّله من الصفحة الرئيسية.' : r.every >= 1 ? `بقي ${plural(r.left, 'درس', 'درسان', 'دروس')} و${plural(left, 'يوم', 'يومان', 'أيام')}. درس كل ${r.every < 2 ? 'يوم' : plural(Math.floor(r.every), 'يوم', 'يومان', 'أيام')} يكفي لإنهاء البرنامج قبل شهر ونصف من الامتحان، وتبقى تلك المدة للمواضيع الكاملة.` : `بقي ${plural(r.left, 'درس', 'درسان', 'دروس')} و${plural(left, 'يوم', 'يومان', 'أيام')}. الوقت ضيق: ادرس الملخص وأهم الأفكار لكل وحدة، ثم انتقل مباشرة إلى تمارينها.`}</p></section></div>
    <div><section className="pane"><h2>مستواك في كل وحدة</h2><ul className="levels">{lv.map((l) => <li key={l.n}><a href={`#unit-${l.n}`}><span>{unit(l.n).short}</span><i role="img" aria-label={`${Math.round(l.v * 100)} من 100`}><u style={{ width: `${Math.max(l.started ? 3 : 0, l.v * 100)}%` }} /></i><b dir="ltr">{Math.round(l.v * 100)}%</b></a><small>{l.started ? `${l.lessons} من ${l.of} دروس، ${l.tried ? plural(l.tried, 'تمرين', 'تمرينان', 'تمارين') : 'لا تمارين'} بعلامة` : 'لم تبدأها بعد'}</small></li>)}</ul><p className="muted">تقدير من الدروس المنجزة والاختبارات القصيرة وعلامات التمارين.</p></section>
      {weak && <section className="pane"><h2>تدرب على نقطة ضعفك</h2><p>أضعف وحدة بدأتها: {unit(weak.n).short}.</p><ul className="plan">{suggest(s, 3, now, weak.n).map((e) => <li key={e.id}><a href={`#ex-${e.id}`}><Icon n="pen" /><span><b>{e.title}</b><small>{num(e.pts)} نقاط</small></span></a></li>)}</ul></section>}
      <section className="pane"><h2>الصعب مشروح بالصوت</h2><p>لكل تمرين صعب ولكل فكرة شرح على السبورة: الفكرة، ثم مفتاح كل سؤال، ثم الحل سطرا سطرا.</p><a className="btn ghost sm" href="#teach"><Icon n="play" s={16} /> الأستاذ يشرح</a></section>
      <section className="pane"><h2>المراجعة</h2><p>{dueCards(s, now) ? `${plural(dueCards(s, now), 'بطاقة', 'بطاقتان', 'بطاقات')} مستحقة اليوم.` : 'لا بطاقات مستحقة اليوم.'} <a href="#review">افتح البطاقات</a></p>{Object.keys(s.errs ?? {}).length > 0 && <p>{dueErrs(s, now).length ? `${plural(dueErrs(s, now).length, 'خطأ', 'خطآن', 'أخطاء')} للإعادة اليوم.` : 'لا أخطاء للإعادة اليوم.'} <a href="#errors">كراس الأخطاء</a></p>}<p>10 أسئلة مخلوطة من كل ما بدأته. <a href="#mix">تدريب مختلط</a></p>{s.exams.length > 0 && <p>آخر المواضيع: {s.exams.slice(-4).map((e) => `${num(e.m)}/20`).join('، ')}.</p>}</section></div></div>
}
const WEEK = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت']
const tally = (d: Day) => [d.l && plural(d.l, 'درس', 'درسان', 'دروس'), d.s && `${plural(d.s, 'سؤال', 'سؤالان', 'أسئلة')} من التمارين`, d.q && `${plural(d.q, 'سؤال', 'سؤالان', 'أسئلة')} من الاختبارات القصيرة`, d.c && plural(d.c, 'بطاقة', 'بطاقتان', 'بطاقات')].filter(Boolean).join('، ')
/** آخر 5 أسابيع: لون أقوى ليوم عمل فيه أكثر. لا سلاسل ولا عقوبة على يوم راحة */
function Days() {
  const s = useStore(), cs = calendar(s), last = cs.filter((c) => !c.later).slice(-7), n = last.filter((c) => c.v).length, sum = (k: 's' | 'q' | 'c' | 'l') => last.reduce((a, c) => a + (c.day?.[k] ?? 0), 0), lv = (v: number) => (v === 0 ? 0 : v < 8 ? 1 : v < 20 ? 2 : 3)
  return <section className="pane"><h2>أيام دراستك</h2><p>{n ? `درست ${plural(n, 'يوما', 'يومين', 'أيام')} من آخر 7 أيام: ${tally({ l: sum('l'), s: sum('s'), q: sum('q'), c: sum('c') })}.` : 'يُلوَّن كل يوم تحل فيه سؤالا أو تراجع بطاقة أو تنهي درسا. ساعة كل يوم أنفع من سبع ساعات في يوم واحد.'}</p>
    <div className="cal" role="img" aria-label={`عملت ${cs.filter((c) => c.v).length} يوما في آخر 5 أسابيع`}>{WEEK.map((d) => <small key={d}>{d}</small>)}{cs.map((c) => <i key={c.k} className={c.later ? 'later' : `v${lv(c.v)}`} title={c.day ? tally(c.day) : undefined}>{c.n}</i>)}</div></section>
}
function TimeTab() {
  const s = useStore(), st = STREAMS[s.stream], ps = phases([6, 7, 7], s.stream), T = total(s.stream), pp = perPoint(s.stream), [pts, setPts] = useState('1,5'), v = parseFloat(pts.replace(',', '.')), hm = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
  return <div className="coach"><div><section className="pane"><h2>خريطة الامتحان: {st.name}</h2><p>المدة {st.hours === 3.5 ? '3 ساعات ونصف' : '4 ساعات ونصف'}. بعد طرح القراءة والمراجعة يبقى <b>{mins(pp)} لكل نقطة</b>.</p>
      <ol className="phases">{ps.map((p) => <li key={p.k} style={{ flexGrow: p.min }} className={p.i === undefined ? 'edge' : ''}><bdi dir="ltr">{hm(p.at)}</bdi><b>{p.k}</b><span>{p.min} د</span></li>)}</ol><p className="muted">مثال لثلاثة تمارين من 6 و7 و7 نقاط، والساعة تبدأ من 0:00. يتغير التوزيع مع نقاط كل موضوع.</p></section>
    <section className="pane"><h2>كم أعطي لهذا السؤال؟</h2><label className="ptc">نقاط السؤال <input inputMode="decimal" dir="ltr" value={pts} onChange={(e) => setPts(e.target.value)} /></label><p role="status" className="big">{v > 0 && v <= 20 ? mins(Math.max(1, v * pp)) : 'اكتب عددا بين 0 و20'}</p></section>
    <section className="pane"><h2>تدرب الآن</h2><p>كل تمرين في التطبيق فيه زر «حل بالوقت»: ترى حصة كل سؤال، وتعرف في النهاية أين ضاع وقتك.</p><div className="acts"><a className="btn sm" href={`#ex-${suggest(s, 1)[0]?.id ?? EXERCISES[0].id}`}>تمرين بالوقت</a><a className="btn ghost sm" href="#exam">موضوع كامل</a></div></section></div>
    <div><section className="pane"><h2>نصائح الامتحان</h2><ol className="tips">{TIPS.map(([a, b]) => <li key={a}><b>{a}</b><p>{b}</p></li>)}</ol></section></div><p className="muted fullrow">{T} دقيقة = {READ} قراءة + {T - READ - CHECK} حل + {CHECK} مراجعة.</p></div>
}
