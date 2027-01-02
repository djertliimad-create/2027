/** القفل: ما يراه غير المشترك مكان الحل أو الفكرة، ونافذة «مجانيك اليوم» */
import { useEffect, useRef, useState } from 'react'
import { SERVER, say, useAccount } from '../lib/account'
import { plural } from '../lib/coach'
import { askOpen, closeWant, leftToday, openFree, placeOf, useSub, useWant } from '../lib/free'
import { comeBack, here } from '../lib/route'
import { useStore } from '../lib/store'
import { Icon, Rich } from './bits'

export const LockBtn = ({ k, t, label, then }: { k: string; t: string; label: string; then?: () => void }) => <button className="btn ghost sm lk" onClick={() => askOpen(k, t, then)}><Icon n="lock" s={17} /> {label}</button>
/** مكان الحلول كلها: بعد التمرين بالوقت، وفي الموضوع التجريبي، وفي ورقة الأستاذ */
export const LockCard = ({ k, t, children, label = 'افتح الحل' }: { k: string; t: string; children: React.ReactNode; label?: string }) => <div className="lockcard"><Icon n="lock" s={22} /><p>{children}</p><LockBtn k={k} t={t} label={label} /></div>

/** شريط واحد: هل بقي مجاني اليوم؟ يختفي عند المشترك، إلا إذا اقترب آخر يوم له */
export function FreeBar() {
  const s = useStore(), sub = useSub(), { user } = useAccount(), now = s.free, left = leftToday(s), days = user && sub ? Math.ceil((user.until - Date.now()) / 864e5) : 99
  if (sub) return days > 3 ? null : <p className="freebar np noprint"><Icon n="gift" s={20} /><span>ينتهي اشتراكك {days <= 1 ? 'خلال 24 ساعة' : `بعد ${plural(days, 'يوم', 'يومين', 'أيام')}`}.</span><a href="#subscribe">جدّد الاشتراك</a></p>
  return <p className="freebar np noprint"><Icon n="gift" s={20} /><span>{left ? <><b>مجانيك اليوم متاح:</b> افتح حل تمرين واحد أو فكرة واحدة.</> : <>فتحت اليوم مجانا: <a href={`#${placeOf(now!.k.at(-1)!)}`}><Rich s={now!.t || 'ما اخترته'} /></a>. المجاني القادم غدا.</>}</span><a className="more" href="#subscribe">اشترك لفتح الكل</a></p>
}
export function Paywall() {
  const w = useWant(); return w ? <Sheet key={w.k} w={w} /> : null
}
function Sheet({ w }: { w: NonNullable<ReturnType<typeof useWant>> }) {
  const s = useStore(), ref = useRef<HTMLDialogElement>(null), left = leftToday(s), idea = w.k.startsWith('idea-'), was = s.free, { user, state } = useAccount(), [busy, setBusy] = useState(false), [err, setErr] = useState('')
  const open = async () => { setBusy(true); setErr(''); try { await openFree(w) } catch (e) { setErr(say(e)); setBusy(false) } }
  useEffect(() => { ref.current!.showModal(); const out = () => closeWant(); addEventListener('hashchange', out); return () => removeEventListener('hashchange', out) }, [])
  return <dialog ref={ref} className="paywall" aria-labelledby="pw-t" onClose={closeWant} onClick={(e) => e.target === ref.current && closeWant()}><div>
    <span className="seal"><Icon n={left ? 'gift' : 'lock'} s={28} /></span>
    {left ? <><h2 id="pw-t">{idea ? 'أهذه فكرتك المجانية اليوم؟' : 'أهذا حلك المجاني اليوم؟'}</h2><p className="what"><Rich s={w.t} /></p><p>لك كل يوم حل تمرين واحد أو فكرة واحدة مجانا. ما تفتحه الآن يبقى مفتوحا حتى منتصف الليل.</p>
      {SERVER && !user && state !== 'offline' ? <><p>أنشئ حسابا مجانيا أولا، أو ادخل إلى حسابك: يلزم ليُحسب لك مجاني كل يوم.</p><a className="btn" href="#entry/new" onClick={() => { comeBack(here()); closeWant() }}>حساب جديد</a><a className="btn ghost" href="#entry" onClick={() => { comeBack(here()); closeWant() }}>عندي حساب</a></> : <button className="btn" autoFocus disabled={busy} onClick={open}>{busy ? 'لحظة…' : 'افتح مجانا'}</button>}{err && <p className="ferr" role="alert">{err}</p>}<a className="btn ghost" href="#subscribe" onClick={closeWant}>اشترك لفتح الكل</a></>
      : <><h2 id="pw-t">استعملت مجانيك اليوم</h2><p>فتحت اليوم: <a href={`#${placeOf(was!.k.at(-1)!)}`} onClick={closeWant}><Rich s={was!.t || 'ما اخترته'} /></a>، ويبقى مفتوحا حتى منتصف الليل. غدا تفتح حلا أو فكرة أخرى.</p>
        <a className="btn" href="#subscribe" onClick={closeWant}>اشترك لفتح الكل</a></>}
    <button className="lnk" onClick={closeWant}>لا، ارجع</button></div></dialog>
}
