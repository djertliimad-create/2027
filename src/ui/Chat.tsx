import { useEffect, useMemo, useRef, useState } from 'react'
import { say, ApiError, isSub, useAccount } from '../lib/account'
import { parseAnswer } from '../lib/answer'
import { refTitle } from '../lib/file'
import type { Msg, Source } from '../lib/prompt'
import { useStore } from '../lib/store'
import { sig } from '../lib/tools'
import { ask, canSee, canWeb, clear, openTutor, shrink, stop, useChat, useEngine, useSide, verify, type Engine } from '../lib/tutor'
import { Form, Icon, M, Rich } from './bits'

/** سطر من جواب الأستاذ: [[ex-…]] و[[lesson-…/h-3]] تصبح رابطا إذا كان المعرّف موجودا في التطبيق، و[[w1]] رقم صفحة من الويب */
const Line = ({ s, web }: { s: string; web?: Source[] }) => <>{s.split(/\[\[([\w-]+(?:\/[\w-]+)*)\]\]/g).map((x, i) => { if (i % 2 === 0) return x && <Rich key={i} s={x} />; const w = /^w(\d+)$/.exec(x), p = w && web?.[+w[1] - 1]; if (w) return p && <sup key={i}><a href={p.url} target="_blank" rel="noopener noreferrer" title={p.title} aria-label={`المصدر ${w[1]}: ${p.title}`}>{w[1]}</a></sup>; const t = refTitle(x); return t && <a key={i} className="ref" href={`#${x}`}><Rich s={t} /></a> })}</>
export const Answer = ({ s, live, web }: { s: string; live?: boolean; web?: Source[] }) => <>{parseAnswer(s, live).map((b, i) => (b.t === 'math' ? <M key={i} t={b.s} d /> : b.t === 'h' ? <h3 key={i}><Line s={b.s} web={web} /></h3> : b.t === 'p' ? <p key={i}><Line s={b.s} web={web} /></p> : b.t === 'ol' ? <ol key={i} start={b.from}>{b.items.map((x, j) => <li key={j}><Line s={x} web={web} /></li>)}</ol> : <ul key={i}>{b.items.map((x, j) => <li key={j}><Line s={x} web={web} /></li>)}</ul>))}</>

const QUICK = {
  tex: ['أين يخطئ التلاميذ في هذا التمرين؟', 'اكتب تمرينا مشابها بأعداد أخرى مع الحل', 'اقترح سلما مفصلا بأرباع النقطة', 'كيف أبسطه لتلميذ متعثر؟'],
  tlesson: ['حضّر لي مذكرة هذا الدرس في ساعة', 'اقترح وضعية انطلاق وتجربة', 'اكتب 5 أسئلة تقويم قصيرة مع أجوبتها', 'ما التصورات الخاطئة الشائعة هنا؟'],
  t: ['ألّف تمرينا جديدا في ثنائي القطب RC مع الحل والسلم', 'حضّر مذكرة درس المتابعة الزمنية', 'خطة معالجة لتلاميذ متعثرين في الميكانيك', 'ما الجديد في القرارات الرسمية هذا الموسم؟'],
  ex: ['درّبني عليه سؤالا بسؤال', 'أعطني تلميحا للسؤال الأول', 'كم يستحق كل سؤال من الوقت؟', 'ما الفكرة الأساسية في هذا التمرين؟'],
  lesson: ['اشرح لي هذا الدرس ببساطة', 'اختبرني بخمسة أسئلة قصيرة', 'ما القوانين التي يجب أن أحفظها هنا؟', 'أعطني مثالا عدديا محلولا'],
  '': ['بماذا أبدأ اليوم حسب مستواي؟', 'درّبني على تمرين يناسبني', 'علّمني كيف أوزع وقتي على الموضوع', 'ما الأخطاء التي تضيّع النقاط في البكالوريا؟'],
}
const kind = (r: string): '' | 'ex' | 'lesson' => (r.startsWith('ex-') ? 'ex' : r.startsWith('lesson-') ? 'lesson' : '')
/** لا أستاذ متصل في هذه النسخة: نقول ذلك، ونعرض ما يعمل دونه */
export function Off({ e }: { e: Engine }) {
  const a = useAccount()
  return <div className="chatoff"><Icon n="coach" s={30} />{e === 'login' ? <><p><b>{a.state === 'offline' ? 'أنت دون اتصال.' : 'سجّل الدخول لتسأل الأستاذ.'}</b> {a.state === 'offline' ? 'يعود الأستاذ عند رجوع الإنترنت.' : `لكل حساب ${a.cfg.free} رسائل مجانية كل يوم.`}</p>{a.state !== 'offline' && <a className="btn" href="#entry">دخول أو حساب جديد</a>}</>
    : <p><b>الأستاذ الذكي غير متصل في هذه النسخة.</b> يعمل بعد تشغيل خادم التطبيق.</p>}
    <p className="muted">تعمل دونه: <a href="#coach">خطة اليوم</a>، <a href="#coach/time">تنظيم الوقت</a>، والتدريب بالوقت داخل كل تمرين.</p></div>
}
/** ما أعاد التطبيق حسابه في الجواب، ومن أين جاء */
function Under({ m, fix }: { m: Msg; fix?: (t: string) => void }) {
  const v = useMemo(() => verify(m.t), [m.t]), refs = (m.refs ?? []).flatMap((r) => { const t = refTitle(r); return t ? [[r, t]] : [] })
  if (!v.n && !refs.length && !m.web?.length) return null
  return <div className="under">
    {v.n > 0 && (v.bad.length ? <div className="chk no"><p><Icon n="warn" s={17} /> أعاد التطبيق حساب {eqs(v.n)}، {v.bad.length === 1 ? 'وواحدة لا تتحقق' : `و${v.bad.length} منها لا تتحقق`}:</p>{v.bad.slice(0, 3).map((b, i) => <div key={i}><M t={b.tex} d /><small>الحساب يعطي <bdi dir="ltr">{sig(b.got, 4)}</bdi></small></div>)}{fix && <button className="btn sm" onClick={() => fix(`أعاد التطبيق حساب جوابك، وهذه المساواة لا تتحقق: $${v.bad[0].tex}$ (الحساب يعطي ${sig(v.bad[0].got, 4)}). راجعها وصحح ما يترتب عليها.`)}>اطلب التصحيح</button>}</div>
      : <p className="chk"><Icon n="check" s={17} /> أعاد التطبيق حساب {eqs(v.n)}: النتيجة نفسها</p>)}
    {m.web && m.web.length > 0 && <div className="webs"><p>من الويب</p><ol>{m.web.map((x) => <li key={x.url}><a href={x.url} target="_blank" rel="noopener noreferrer"><bdi>{x.title}</bdi></a> <small dir="ltr">{host(x.url)}</small></li>)}</ol></div>}
    {refs.length > 0 && <details><summary>قرأ قبل الجواب {refs.length === 1 ? 'فقرة واحدة' : refs.length === 2 ? 'فقرتين' : `${refs.length} فقرات`} من التطبيق</summary><ul>{refs.map(([r, t]) => <li key={r}><a href={`#${r}`}><Rich s={t} /></a></li>)}</ul></details>}</div>
}
const eqs = (n: number) => (n === 1 ? 'مساواة عددية واحدة' : n === 2 ? 'مساواتين عدديتين' : `${n} ${n > 10 ? 'مساواة عددية' : 'مساويات عددية'}`)
const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, '') } catch { return '' } }
const Bubble = ({ m, live, seek, fix }: { m: Msg; live?: boolean; seek?: boolean; fix?: (t: string) => void }) => <li className={m.r === 'u' ? 'me' : 'him'}>{m.r === 'u' ? <>{m.img && (m.img.startsWith('data:') ? <img src={m.img} alt="صورة إجابتي" /> : <span className="pic"><Icon n="camera" s={16} /> صورة إجابتي</span>)}{m.t && <p dir="auto"><Rich s={m.t} /></p>}</> : <>{m.t && <Answer s={m.t} live={live} web={m.web} />}{live ? (!m.t || seek) && <p className="think"><i /><i /><i /><span>{seek ? 'يبحث في الويب' : 'الأستاذ يفكر'}</span></p> : <Under m={m} fix={fix} />}</>}</li>

export function Chat({ id = '', drawer }: { id?: string; drawer?: boolean }) {
  const teach = useStore().role === 'teacher', c = useChat(id), e = useEngine(), a = useAccount(), [t, setT] = useState(''), [img, setImg] = useState<string>(), [err, setErr] = useState(''), [web, setWeb] = useState(false), box = useRef<HTMLOListElement>(null), inp = useRef<HTMLTextAreaElement>(null), stick = useRef(true)
  const len = c.msgs.length, tail = c.msgs[len - 1]?.t, on = e === 'server' || e === 'sample', title = id && refTitle(id)
  useEffect(() => { const b = box.current; if (b && stick.current) b.scrollTop = b.scrollHeight }, [len, tail, c.err])
  useEffect(() => { if (drawer && matchMedia('(hover:hover)').matches) inp.current?.focus() }, [drawer, on])
  if (e === 'none' || (e === 'login' && !len)) return <div className="chat"><Off e={e} /></div>
  const send = (x = t) => { const v = x.trim(); if ((!v && !img) || c.busy || !on) return; stick.current = true; ask(id, v, img, web); setT(''); setImg(undefined); setErr('') }
  const file = async (f?: File) => { if (!f) return; try { setErr(''); setImg(await shrink(f)) } catch (x) { setErr(say(x)) } }
  const out = c.err === 'quota' || c.err === 'quota-free'
  return <div className="chat">
    <ol ref={box} className="msgs" aria-live="polite" aria-busy={c.busy} onScroll={(x) => { const b = x.currentTarget; stick.current = b.scrollHeight - b.scrollTop - b.clientHeight < 60 }}>
      {!len && <li className="hello"><p>{title ? <>أمامي {id.startsWith('ex-') ? 'تمرين' : 'درس'} «<Rich s={title} />». كيف أساعدك؟</> : teach ? 'أساعدك في التحضير: مذكرة، سؤال جديد بحله وسلمه، أو خطة معالجة. أقرأ محتوى التطبيق قبل الجواب.' : 'أعرف شعبتك ونتائجك في التطبيق. اسألني عن درس، أو اطلب تمرينا نحله معا خطوة خطوة.'}</p><div className="quick">{QUICK[teach ? (`t${kind(id)}` as const) : kind(id)].map((x) => <button key={x} disabled={!on} onClick={() => { if (/القرارات الرسمية/.test(x) && canWeb()) { setWeb(true); ask(id, x, undefined, true) } else send(x) }}>{x}</button>)}</div></li>}
      {c.msgs.map((m, i) => <Bubble key={i} m={m} live={c.busy && i === len - 1} seek={c.web} fix={on && !c.busy && i === len - 1 ? (x) => { stick.current = true; ask(id, x) } : undefined} />)}
      {c.err && <li className="bad" role="alert"><p>{say(new ApiError(c.err))}</p>{out ? c.err === 'quota-free' && <a className="btn sm" href="#subscribe">الاشتراك</a> : c.err === 'login' ? <a className="btn sm" href="#entry">دخول</a> : <button className="btn ghost sm" onClick={() => ask(id, '', undefined, web && !/^web/.test(c.err!))}>أعد المحاولة</button>}</li>}
    </ol>
    <Form send={() => { send() }}>
      {img && <div className="att"><img src={img} alt="الصورة التي سترسل" /><button type="button" aria-label="احذف الصورة" onClick={() => setImg(undefined)}><Icon n="close" s={16} /></button><span>سيقرأ الأستاذ هذه الصورة</span></div>}
      {on && canWeb() && <button type="button" className={`webt${web ? ' on' : ''}`} aria-pressed={web} onClick={() => setWeb(!web)}><Icon n="globe" s={18} /> ابحث في الويب{web && <small>أبطأ، ويذكر المواقع التي أخذ منها</small>}</button>}
      {err && <p className="ferr" role="alert">{err}</p>}
      <div className="inrow">{canSee() && <label className="cam" title="صورة إجابتي"><Icon n="camera" /><input type="file" accept="image/*" aria-label="أرفق صورة إجابتك" onChange={(x) => { file(x.target.files?.[0]); x.target.value = '' }} /></label>}
        <textarea ref={inp} rows={1} value={t} maxLength={4000} disabled={!on} aria-label="سؤالك للأستاذ" placeholder={e === 'wait' ? 'جار الاتصال بالأستاذ…' : 'اكتب سؤالك أو إجابتك'} onChange={(x) => { setT(x.target.value); x.target.style.height = 'auto'; x.target.style.height = `${Math.min(150, x.target.scrollHeight)}px` }} onKeyDown={(x) => { if (x.key === 'Enter' && !x.shiftKey && !x.nativeEvent.isComposing && matchMedia('(hover:hover)').matches) { x.preventDefault(); send(); (x.target as HTMLTextAreaElement).style.height = 'auto' } }} />
        {c.busy ? <button type="button" className="go" aria-label="أوقف الجواب" onClick={() => stop(id)}><Icon n="stop" /></button> : <button className="go" aria-label="أرسل" disabled={!on || (!t.trim() && !img)}><Icon n="send" /></button>}</div>
      <p className="fine">قد يخطئ الأستاذ الذكي. التطبيق يعيد حساب الأعداد، وراجع أنت الفكرة.{e === 'server' && a.user && <> بقي لك اليوم {a.left} من {isSub(a.user) ? a.cfg.sub : a.cfg.free}.</>}{len > 0 && !c.busy && <> <button type="button" onClick={() => clear(id)}>محادثة جديدة</button></>}</p>
    </Form></div>
}
/** الأستاذ بجانب الدرس أو التمرين المفتوح */
export function Drawer({ id, close }: { id: string; close: () => void }) {
  const ref = useRef<HTMLElement>(null), t = refTitle(id)
  useEffect(() => { ref.current!.focus({ preventScroll: true }); const f = (e: KeyboardEvent) => e.key === 'Escape' && close(); addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [])
  return <aside ref={ref} tabIndex={-1} className="drawer" role="dialog" aria-label="الأستاذ"><header><Icon n="coach" /><div><b>الأستاذ</b>{t && <small><Rich s={t} /></small>}</div><button aria-label="إغلاق" onClick={close}><Icon n="close" /></button></header><Chat key={id} id={id} drawer /></aside>
}
/** زر ثابت في صفحات الدروس والتمارين */
export const Fab = ({ id }: { id: string }) => (useSide() ? null : <button className="fab" onClick={() => openTutor(id)}><Icon n="coach" s={22} /> اسأل الأستاذ</button>)
