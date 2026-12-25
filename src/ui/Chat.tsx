import { useEffect, useRef, useState } from 'react'
import { say, ApiError, isSub, useAccount } from '../lib/account'
import { parseAnswer } from '../lib/answer'
import { refTitle } from '../lib/file'
import type { Msg } from '../lib/prompt'
import { ask, canSee, clear, openTutor, shrink, stop, useChat, useEngine, useSide, type Engine } from '../lib/tutor'
import { Form, Icon, M, Rich } from './bits'

/** سطر من جواب الأستاذ: [[ex-…]] تصبح رابطا إذا كان المعرّف موجودا في التطبيق */
const Line = ({ s }: { s: string }) => <>{s.split(/\[\[([a-z0-9-]+)\]\]/g).map((x, i) => { if (i % 2 === 0) return x && <Rich key={i} s={x} />; const t = refTitle(x); return t && <a key={i} className="ref" href={`#${x}`}><Rich s={t} /></a> })}</>
export const Answer = ({ s, live }: { s: string; live?: boolean }) => <>{parseAnswer(s, live).map((b, i) => (b.t === 'math' ? <M key={i} t={b.s} d /> : b.t === 'h' ? <h3 key={i}><Line s={b.s} /></h3> : b.t === 'p' ? <p key={i}><Line s={b.s} /></p> : b.t === 'ol' ? <ol key={i} start={b.from}>{b.items.map((x, j) => <li key={j}><Line s={x} /></li>)}</ol> : <ul key={i}>{b.items.map((x, j) => <li key={j}><Line s={x} /></li>)}</ul>))}</>

const QUICK = {
  ex: ['درّبني عليه سؤالا بسؤال', 'أعطني تلميحا للسؤال الأول', 'كم يستحق كل سؤال من الوقت؟', 'ما الفكرة الأساسية في هذا التمرين؟'],
  lesson: ['اشرح لي هذا الدرس ببساطة', 'اختبرني بخمسة أسئلة قصيرة', 'ما القوانين التي يجب أن أحفظها هنا؟', 'أعطني مثالا عدديا محلولا'],
  '': ['بماذا أبدأ اليوم حسب مستواي؟', 'درّبني على تمرين يناسبني', 'علّمني كيف أوزع وقتي على الموضوع', 'ما الأخطاء التي تضيّع النقاط في البكالوريا؟'],
}
const kind = (r: string) => (r.startsWith('ex-') ? 'ex' : r.startsWith('lesson-') ? 'lesson' : '')
/** لا أستاذ متصل في هذه النسخة: نقول ذلك، ونعرض ما يعمل دونه */
export function Off({ e }: { e: Engine }) {
  const a = useAccount()
  return <div className="chatoff"><Icon n="coach" s={30} />{e === 'login' ? <><p><b>{a.state === 'offline' ? 'أنت دون اتصال.' : 'سجّل الدخول لتسأل الأستاذ.'}</b> {a.state === 'offline' ? 'يعود الأستاذ عند رجوع الإنترنت.' : `لكل حساب ${a.cfg.free} رسائل مجانية كل يوم.`}</p>{a.state !== 'offline' && <a className="btn" href="#entry">دخول أو حساب جديد</a>}</>
    : <p><b>الأستاذ الذكي غير متصل في هذه النسخة.</b> يعمل بعد تشغيل خادم التطبيق.</p>}
    <p className="muted">تعمل دونه: <a href="#coach">خطة اليوم</a>، <a href="#coach/time">تنظيم الوقت</a>، والتدريب بالوقت داخل كل تمرين.</p></div>
}
const Bubble = ({ m, live }: { m: Msg; live?: boolean }) => <li className={m.r === 'u' ? 'me' : 'him'}>{m.r === 'u' ? <>{m.img && (m.img.startsWith('data:') ? <img src={m.img} alt="صورة إجابتي" /> : <span className="pic"><Icon n="camera" s={16} /> صورة إجابتي</span>)}{m.t && <p dir="auto">{m.t}</p>}</> : m.t ? <Answer s={m.t} live={live} /> : <p className="think"><i /><i /><i /><span>الأستاذ يفكر</span></p>}</li>

export function Chat({ id = '', drawer }: { id?: string; drawer?: boolean }) {
  const c = useChat(id), e = useEngine(), a = useAccount(), [t, setT] = useState(''), [img, setImg] = useState<string>(), [err, setErr] = useState(''), box = useRef<HTMLOListElement>(null), inp = useRef<HTMLTextAreaElement>(null), stick = useRef(true)
  const len = c.msgs.length, tail = c.msgs[len - 1]?.t, on = e === 'server' || e === 'sample', title = id && refTitle(id)
  useEffect(() => { const b = box.current; if (b && stick.current) b.scrollTop = b.scrollHeight }, [len, tail, c.err])
  useEffect(() => { if (drawer && matchMedia('(hover:hover)').matches) inp.current?.focus() }, [drawer, on])
  if (e === 'none' || (e === 'login' && !len)) return <div className="chat"><Off e={e} /></div>
  const send = (x = t) => { const v = x.trim(); if ((!v && !img) || c.busy || !on) return; stick.current = true; ask(id, v, img); setT(''); setImg(undefined); setErr('') }
  const file = async (f?: File) => { if (!f) return; try { setErr(''); setImg(await shrink(f)) } catch (x) { setErr(say(x)) } }
  const out = c.err === 'quota' || c.err === 'quota-free'
  return <div className="chat">
    <ol ref={box} className="msgs" aria-live="polite" aria-busy={c.busy} onScroll={(x) => { const b = x.currentTarget; stick.current = b.scrollHeight - b.scrollTop - b.clientHeight < 60 }}>
      {!len && <li className="hello"><p>{title ? <>أمامي {id.startsWith('ex-') ? 'تمرين' : 'درس'} «<Rich s={title} />». كيف أساعدك؟</> : 'أعرف شعبتك ونتائجك في التطبيق. اسألني عن درس، أو اطلب تمرينا نحله معا خطوة خطوة.'}</p><div className="quick">{QUICK[kind(id)].map((x) => <button key={x} disabled={!on} onClick={() => send(x)}>{x}</button>)}</div></li>}
      {c.msgs.map((m, i) => <Bubble key={i} m={m} live={c.busy && i === len - 1} />)}
      {c.err && <li className="bad" role="alert"><p>{say(new ApiError(c.err))}</p>{out ? c.err === 'quota-free' && <a className="btn sm" href="#subscribe">الاشتراك</a> : c.err === 'login' ? <a className="btn sm" href="#entry">دخول</a> : <button className="btn ghost sm" onClick={() => ask(id, '')}>أعد المحاولة</button>}</li>}
    </ol>
    <Form send={() => { send() }}>
      {img && <div className="att"><img src={img} alt="الصورة التي سترسل" /><button type="button" aria-label="احذف الصورة" onClick={() => setImg(undefined)}><Icon n="close" s={16} /></button><span>سيقرأ الأستاذ هذه الصورة</span></div>}
      {err && <p className="ferr" role="alert">{err}</p>}
      <div className="inrow">{canSee() && <label className="cam" title="صورة إجابتي"><Icon n="camera" /><input type="file" accept="image/*" aria-label="أرفق صورة إجابتك" onChange={(x) => { file(x.target.files?.[0]); x.target.value = '' }} /></label>}
        <textarea ref={inp} rows={1} value={t} maxLength={4000} disabled={!on} aria-label="سؤالك للأستاذ" placeholder={e === 'wait' ? 'جار الاتصال بالأستاذ…' : 'اكتب سؤالك أو إجابتك'} onChange={(x) => { setT(x.target.value); x.target.style.height = 'auto'; x.target.style.height = `${Math.min(150, x.target.scrollHeight)}px` }} onKeyDown={(x) => { if (x.key === 'Enter' && !x.shiftKey && !x.nativeEvent.isComposing && matchMedia('(hover:hover)').matches) { x.preventDefault(); send(); (x.target as HTMLTextAreaElement).style.height = 'auto' } }} />
        {c.busy ? <button type="button" className="go" aria-label="أوقف الجواب" onClick={() => stop(id)}><Icon n="stop" /></button> : <button className="go" aria-label="أرسل" disabled={!on || (!t.trim() && !img)}><Icon n="send" /></button>}</div>
      <p className="fine">قد يخطئ الأستاذ الذكي: راجع معه كل حساب.{e === 'server' && a.user && <> بقي لك اليوم {a.left} من {isSub(a.user) ? a.cfg.sub : a.cfg.free}.</>}{len > 0 && !c.busy && <> <button type="button" onClick={() => clear(id)}>محادثة جديدة</button></>}</p>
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
