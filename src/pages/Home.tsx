import { UNITS, STREAMS, type Stream } from '../content/units'
import { LESSONS, EXERCISES, core, forStream, titleOf } from '../lib/catalog'
import { cardsToday, dueErrs, isDone, mins, plural } from '../lib/coach'
import { DESIGNS } from '../lib/look'
import { hex } from '../lib/oklch'
import { PAPERS } from '../lib/papers'
import { day, daysTo, set, useStore } from '../lib/store'
import { SIMS, sim } from '../sims/defs'
import { Art, Frame, Icon, Meter, Rich } from '../ui/bits'
import { FreeBar } from '../ui/Gate'
import { MiniLab } from '../ui/Lab'
import { SearchBox } from '../ui/SearchBox'
import { TeacherTools } from '../ui/TeacherTools'
import { LIST } from '../live'

const HERO = { h: 35.8, e: 0, pl: 0 }
export function StreamPick() {
  const s = useStore()
  return <div className="seg streams" role="radiogroup" aria-label="الشعبة">{(Object.keys(STREAMS) as Stream[]).map((k) => <button type="button" key={k} role="radio" aria-checked={s.stream === k} className={s.stream === k ? 'on' : ''} onClick={() => set({ stream: k })}>{STREAMS[k].name}</button>)}</div>
}
export const useNext = () => { const s = useStore(), ls = core(forStream(LESSONS, s.stream)); return ls.find((l) => !s.done[l.id]) }
export function UnitFrames() {
  const s = useStore(), t = s.role === 'teacher', first = useNext(), next = t ? undefined : first, us = UNITS.filter((u) => u.streams.includes(s.stream))
  return <div className={`units n${us.length}`}>{us.map((u) => {
    const own = forStream(LESSONS, s.stream).filter((l) => l.unit === u.n), ls = u.extra ? own : core(own), d = ls.filter((l) => s.done[l.id]).length, on = next?.unit === u.n
    return <a key={u.n} href={`#unit-${u.n}`} className={`ulink u${u.n}`}><Frame on={on} name={<>{u.kind} · {u.fr}</>} pill={t ? <>{u.extra && 'خارج الملخص · '}{plural(ls.length, 'درس', 'درسان', 'دروس')}</> : u.extra ? <>خارج الملخص · {d} / {ls.length}</> : <>{d} / {ls.length} دروس</>} style={{ '--c': u.color } as React.CSSProperties}>
      <Art n={u.n} /><h3><small>الوحدة {u.n}</small>{u.short}</h3><p>{u.blurb}</p></Frame>
      {on && <span className="cursor" aria-hidden="true"><svg width="22" height="24" viewBox="0 0 22 24"><path d="M2 2l6 19 4-8 8-3z" fill="var(--sel)" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg><b>أنت هنا</b></span>}</a>
  })}</div>
}
/** عمل اليوم في سطر واحد، تحت الوحدات */
function CoachStrip() {
  const s = useStore(), now = day(), p = s.plan?.day === now && s.plan.stream === s.stream ? s.plan : undefined, next = p?.items.find((x) => !isDone(x, s, now)), ok = p?.items.filter((x) => isDone(x, s, now)).length ?? 0
  return <a className="strip" href="#coach"><Icon n="coach" s={30} /><span><b>{!p ? 'أستاذك المرافق' : next ? `خطة اليوم: ${ok} من ${p.items.length}` : 'أنهيت خطة اليوم'}</b><small>{!p ? 'قل له كم من الوقت عندك اليوم، فيختار لك ما تدرسه وما تتدرب عليه، ويعلمك كيف توزع وقتك.' : next ? <>الموالي: <Rich s={next.k === 'cards' ? 'بطاقات القوانين' : next.k === 'errs' ? 'كراس الأخطاء' : next.k === 'exam' ? 'موضوع تجريبي كامل' : titleOf(`${next.k}-${next.id}`) ?? ''} />، {mins(next.min)}</> : 'استرح، أو اسأله عما لم تفهمه.'}</small></span><Icon n="next" /></a>
}
export default function Home() {
  const s = useStore(), teacher = s.role === 'teacher', next = useNext(), left = daysTo(s.examDate), ls = core(forStream(LESSONS, s.stream)), done = ls.filter((l) => s.done[l.id]).length
  const c = cardsToday(s), due = c.due.length + c.fresh.length, wrong = dueErrs(s).length
  return <>
    <section className="hero">
      <div className="lead">
        <h1>{teacher ? 'حضّر دروسك وفروضك، واعرض الظاهرة أمام القسم' : 'فيزياء البكالوريا، تراها وتحرّكها بيدك'}</h1>
        <p>كل برنامج السنة الثالثة ثانوي: {ls.length} درسا، {SIMS.filter((x) => UNITS[x.unit - 1].streams.includes(s.stream)).length} مخبرا ثلاثي الأبعاد، وتمارين محلولة بسلم التنقيط.</p>
        <StreamPick />
        {teacher ? <><a className="btn" href="#maker">اصنع فرضا أو اختبارا</a> <a className="btn ghost" href="#prep">حضّر درسا</a> <a className="btn ghost" href="#build">أنشئ محاكاة</a></> : <>
          {next ? <a className="btn" href={`#lesson-${next.id}`}>{done ? 'واصل' : 'ابدأ'}: {next.title}</a> : <a className="btn" href="#exam">أنهيت كل الدروس. جرّب موضوعا كاملا</a>}
          <a className="btn ghost" href="#lab">كل المخابر</a> <a className="btn ghost" href="#videos"><Icon n="play" /> فيديوهات وملخصات PDF</a>
          <div className="overall"><Meter v={done} n={ls.length} /><span>{done} من {ls.length} درسا</span></div>
        </>}
      </div>
      <Frame on name={<><Icon n="cube" s={15} /> المخبر · قمر جيومستقر</>} pill="اسحب المشهد لتدويره" className="herolab"><MiniLab def={sim('satellite')!} start={HERO} /></Frame>
    </section>
    <section className="board"><SearchBox /><h2>الوحدات</h2><UnitFrames /></section>
    <FreeBar />
    {!teacher && <CoachStrip />}
    <a className="strip two" href="#bac"><Icon n="book" s={30} /><span><b>البكالوريات السابقة</b><small>كل المواضيع الرسمية من {PAPERS.at(-1)!.y} إلى {PAPERS[0].y} بموضوعيها: محلولة سؤالا بسؤال، وتُحل بالوقت كما في القاعة.</small></span></a>
    <a className="strip two" href="#look"><Icon n="palette" s={30} /><span><b>اختر تصميمك</b><small>{DESIGNS.length} تصميما نهاريا وليليا، ثم غيّر اللون والخط والورقة والخلفية كما تحب.</small></span><span className="looks" aria-hidden="true">{DESIGNS.slice(1, 7).map((d) => <i key={d.id} style={{ background: hex(d.light.a) }} />)}</span></a>
    {!teacher && <a className="strip two" href="#profs"><Icon n="users" s={30} /><span><b>اختر أستاذك</b><small>أساتذة الفيزياء المعروفون في الجزائر: ما ينشره كل واحد، مرتبا حسب الوحدة ونوع الدرس، مع روابط قنواتهم.</small></span></a>}
    {teacher ? <TeacherTools /> : <section className="today">
      <a className="panel" href="#review"><Icon n="cards" s={24} /><h3>بطاقات القوانين</h3><b>{due}</b><p>{due ? 'بطاقة لمراجعة اليوم' : 'أنهيت بطاقات اليوم'}</p></a>
      <a className="panel" href={wrong ? '#errors' : '#mix'}><Icon n="again" s={24} /><h3>{wrong ? 'كراس الأخطاء' : 'تدريب مختلط'}</h3><b>{wrong || 10}</b><p>{wrong ? 'سؤال أخطأت فيه حان وقت إعادته' : 'أسئلة قصيرة من كل ما بدأته'}</p></a>
      <a className="panel" href="#exam"><Icon n="clock" s={24} /><h3>موضوع تجريبي</h3><b dir="ltr">{STREAMS[s.stream].hours === 3.5 ? '3h30' : '4h30'}</b><p>3 تمارين من 20 نقطة، بتوقيت الامتحان</p></a>
      <a className="panel" href="#live"><Icon n="sliders" s={24} /><h3>الأوراق الحية</h3><b>{LIST.length}</b><p>غيّر الأعداد، فيتغير الحل والجدول والبيان</p></a>
      <a className="panel" href="#exercises"><Icon n="pen" s={24} /><h3>تمارين محلولة</h3><b>{forStream(EXERCISES, s.stream).length}</b><p>أنجزت منها {forStream(EXERCISES, s.stream).filter((e) => s.ex[e.id]).length}</p></a>
      <div className="panel"><Icon n="check" s={24} /><h3><label htmlFor="exam-date">موعد البكالوريا</label></h3><b>{left > 0 ? left : 0}</b><p>يوما متبقيا. التاريخ تقديري، عدّله عند صدور الرزنامة الرسمية. <a href="#tools/info">معلومات البكالوريا</a></p><input id="exam-date" type="date" value={s.examDate} onChange={(e) => e.target.value && set({ examDate: e.target.value })} /></div>
    </section>}
  </>
}
