import { useEffect, useState, type ReactNode, useRef } from 'react'
import { STREAMS } from '../content/units'
import { SERVER, account, devices, isSub, recover, remove, rename, savedCode, say, signIn, signOut, signUp, useAccount, classes, type Device, type Role } from '../lib/account'
import { weakPassword } from '../lib/login'
import { design } from '../lib/look'
import { backTo, go } from '../lib/route'
import { backup, day, restore, set, useStore } from '../lib/store'
import { Form, Frame, Icon } from '../ui/bits'
import { useClasses } from '../ui/Homework'
import { StreamPick } from './Home'

const ROLES: { k: Role; t: string; p: string; c: string }[] = [{ k: 'student', t: 'تلميذ', p: 'أتعلم وأتدرب، ومعي أستاذ يرافقني حتى البكالوريا.', c: '#a6cffa' }, { k: 'teacher', t: 'أستاذ', p: 'أنشئ أقساما، أعطي واجبات، وأتابع تقدم تلاميذي.', c: '#9cdbbe' }]
const ART: Record<Role, ReactNode> = {
  student: <><path d="M60 40h56q12 0 12 12v92q0-10-12-10H60z" fill="#fff" /><path d="M196 40h-56q-12 0-12 12v92q0-10 12-10h56z" fill="#fff" /><path d="M72 62h40M72 78h40M72 94h26" stroke="#2c3d40" strokeWidth="5" strokeLinecap="round" /><path d="M144 116V60M144 116h40M146 112c8-34 18-42 36-44" fill="none" stroke="#c94b35" strokeWidth="5" strokeLinecap="round" /></>,
  teacher: <><rect x="44" y="26" width="168" height="98" rx="8" fill="#2c3d40" /><path d="M66 98c20-54 44-54 62-20s40 20 60-26" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" /><circle cx="128" cy="78" r="7" fill="#e8b93f" /><path d="M92 124l-14 34M164 124l14 34" stroke="#2c3d40" strokeWidth="7" strokeLinecap="round" /></>,
}
/** إرسال نموذج: زر معطل أثناء الانتظار، والخطأ بجانبه */
export function useSend() {
  const [busy, setBusy] = useState(false), [err, setErr] = useState('')
  const send = async (f: () => Promise<unknown>) => { setBusy(true); setErr(''); try { await f(); return true } catch (x) { setErr(typeof x === 'string' ? x : say(x)); return false } finally { setBusy(false) } }
  return { busy, err, send, note: err && <p className="ferr" role="alert">{err}</p> }
}
export const Pass = ({ v, on, fresh, label = 'كلمة السر' }: { v: string; on: (v: string) => void; fresh?: boolean; label?: string }) => { const [see, setSee] = useState(false); return <label className="fld"><span>{label}</span><span className="pw"><input type={see ? 'text' : 'password'} dir="ltr" required value={v} onChange={(e) => on(e.target.value)} autoComplete={fresh ? 'new-password' : 'current-password'} minLength={fresh ? 8 : undefined} /><button type="button" aria-label={see ? 'أخف كلمة السر' : 'أظهر كلمة السر'} aria-pressed={see} onClick={() => setSee(!see)}><Icon n={see ? 'eyeoff' : 'eye'} /></button></span>{fresh && <small>8 أحرف أو أكثر. لا تستعمل كلمة سر بريدك.</small>}</label> }
const Who = ({ v, on }: { v: string; on: (v: string) => void }) => <label className="fld"><span>البريد الإلكتروني أو رقم الهاتف</span><input dir="ltr" required value={v} onChange={(e) => on(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="0555 12 34 56" /></label>
const home = (r?: Role) => go(backTo() || (r === 'teacher' ? 'class' : 'coach'))

export function Entry({ mode }: { mode?: string }) {
  const s = useStore(), a = useAccount(), [role, setRole] = useState<Role>(s.role ?? 'student'), [id, setId] = useState(''), [pw, setPw] = useState(''), [name, setName] = useState(s.name ?? ''), [rec, setRec] = useState(''), f = useSend(), tab = mode === 'new' || mode === 'reset' ? mode : 'in'
  if (SERVER && a.user) return <div className="entry"><header className="top"><h1>أنت داخل باسم {a.user.name}</h1><div className="acts"><a className="btn" href="#home">الصفحة الرئيسية</a><a className="btn ghost" href="#account">حسابي</a></div></header></div>
  const guest = () => { set({ seen: 1, role, ...(name.trim() && { name: name.trim().slice(0, 40) }) }); home(role) }
  const submit = async () => {
    if (tab !== 'in') { const w = weakPassword(pw, id); if (w) { f.send(() => Promise.reject(w)); return } }
    if (await f.send(() => (tab === 'in' ? signIn(id, pw) : tab === 'new' ? signUp(id, pw, { role, name: name.trim(), stream: s.stream }) : recover(id, pw, rec)))) home(account().user?.role)
  }
  return <div className="entry"><header className="top"><h1>أهلا بك في المسار الصحيح</h1><p>من يدخل الآن؟</p></header>
    <div className="roles" role="radiogroup" aria-label="تلميذ أو أستاذ">{ROLES.map((r) => <button key={r.k} role="radio" aria-checked={role === r.k} onClick={() => setRole(r.k)}><Frame on={role === r.k} style={{ '--c': r.c } as React.CSSProperties}><svg viewBox="0 0 256 166" aria-hidden="true">{ART[r.k]}</svg><h2>{r.t}</h2><p>{r.p}</p></Frame></button>)}</div>
    {SERVER ? <Form className="pane form" send={submit}><nav className="seg" aria-label="دخول أو حساب جديد"><a href="#entry" className={tab === 'in' ? 'on' : ''}>دخول</a><a href="#entry/new" className={tab === 'new' ? 'on' : ''}>حساب جديد</a></nav>
      {tab === 'reset' && <p>اكتب رمز الاسترجاع الذي حفظته عند إنشاء الحساب، ثم كلمة سر جديدة. ضاع الرمز أيضا؟ صاحب التطبيق يعطيك رمزا جديدا بعد أن يتأكد منك{a.cfg.pay.contact && <>: <Contact c={a.cfg.pay.contact} /></>}.</p>}
      {tab === 'new' && <label className="fld"><span>الاسم الكامل</span><input required minLength={2} maxLength={40} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>}
      <Who v={id} on={setId} />{tab === 'reset' && <label className="fld"><span>رمز الاسترجاع</span><input dir="ltr" required value={rec} onChange={(e) => setRec(e.target.value)} autoComplete="off" autoCapitalize="characters" placeholder="XXXX-XXXX-XXXX" /></label>}
      <Pass v={pw} on={setPw} fresh={tab !== 'in'} label={tab === 'reset' ? 'كلمة السر الجديدة' : undefined} />
      {tab === 'new' && role === 'student' && <div className="fld"><span>الشعبة</span><StreamPick /></div>}
      {f.note}<button className="btn" disabled={f.busy}>{f.busy ? 'لحظة…' : tab === 'in' ? 'ادخل' : tab === 'new' ? 'أنشئ الحساب' : 'غيّر كلمة السر وادخل'}</button>
      {tab === 'in' && <a href="#entry/reset">نسيت كلمة السر</a>}
      {tab === 'new' && <p className="muted">نحفظ اسمك وبريدك أو رقمك وشعبتك وتقدمك ونوع أجهزتك، وإذا اشتركت فمبلغ الدفع ورقم العملية، ولا شيء غير ذلك. أستاذ القسم الذي تنضم إليه يرى اسمك وتقدمك. أسئلتك للأستاذ الذكي وصورك تُرسل إلى خدمة ذكاء اصطناعي خارجية دون اسمك. إذا كان عمرك أقل من 18 سنة فأنشئ الحساب بموافقة وليّك.</p>}</Form>
      : <Form className="pane form" send={() => { guest() }}><label className="fld"><span>اسمك (اختياري)</span><input maxLength={40} value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" /></label>{role === 'student' && <div className="fld"><span>الشعبة</span><StreamPick /></div>}<button className="btn">ادخل</button><p className="muted">هذه نسخة تجريبية دون خادم: لا حساب فيها ولا كلمة سر، ويبقى اسمك وتقدمك في هذا الجهاز. الدخول بالبريد أو رقم الهاتف يعمل في النسخة المشغلة على خادمك.</p></Form>}
    {SERVER && <button className="guest" onClick={guest}>أكمل دون حساب</button>}</div>
}
/** يظهر مرة واحدة بعد إنشاء الحساب أو تغيير كلمة السر */
export function Recovery() {
  const a = useAccount(), [ok, setOk] = useState(false), [cp, setCp] = useState(false)
  return <div className="entry"><header className="top"><h1>احفظ رمز الاسترجاع</h1><p>إذا نسيت كلمة السر فبهذا الرمز تسترجع حسابك وحدك وفورا. اكتبه في كراسك أو صوّره. لن يظهر مرة أخرى.</p></header>
    <div className="pane form"><b className="code" dir="ltr">{a.recovery}</b><button className="btn ghost" onClick={() => navigator.clipboard?.writeText(a.recovery!).then(() => setCp(true), () => {})}><Icon n="copy" s={18} /> {cp ? 'نُسخ' : 'انسخ الرمز'}</button><label className="agree"><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} /> حفظت الرمز في مكان آمن</label><button className="btn" disabled={!ok} onClick={savedCode}>واصل</button></div></div>
}
export const Contact = ({ c }: { c: string }) => (/^https:\/\//i.test(c) ? <a href={c} target="_blank" rel="noopener noreferrer"><bdi dir="ltr">{c.replace(/^https:\/\//i, '')}</bdi></a> : <b dir="ltr">{c}</b>)
export const until = (t: number) => { const d = new Date(t); return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}` }
export function AccountPage() {
  const s = useStore(), a = useAccount(), [name, setName] = useState(s.name ?? ''), [pw, setPw] = useState(''), [del, setDel] = useState(false), f = useSend(), g = useSend(), u = a.user
  if (SERVER && !u) return a.state === 'wait' ? <p className="vwait">لحظة…</p> : a.state === 'offline' ? <div className="entry"><header className="top"><h1>أنت دون اتصال</h1><p>تقدمك محفوظ في هذا الجهاز، ويُنقل إلى حسابك عند رجوع الإنترنت.</p></header></div> : <Entry />
  const role = u?.role ?? s.role ?? 'student'
  return <><header className="top"><h1>{u?.name || s.name || 'ملفي'}</h1><p>{role === 'teacher' ? 'أستاذ' : `تلميذ · ${STREAMS[s.stream].name}`}{u && <> · <bdi dir="ltr">{u.login}</bdi></>}</p></header>
    <div className="coach"><div>
      <Form className="pane form" send={() => { u ? f.send(() => rename(name)) : set({ name: name.trim().slice(0, 40) }) }}><h2>المعلومات</h2><label className="fld"><span>الاسم</span><input required={!!u} minLength={u ? 2 : 0} maxLength={40} value={name} onChange={(e) => setName(e.target.value)} /></label>{f.note}<button className="btn sm" disabled={f.busy || name.trim() === (u?.name ?? s.name ?? '')}>احفظ الاسم</button>
        <div className="fld"><span>الشعبة</span><StreamPick /></div>{!u && <div className="fld"><span>أدخل بصفة</span><div className="seg" role="radiogroup" aria-label="تلميذ أو أستاذ">{ROLES.map((r) => <button type="button" key={r.k} role="radio" aria-checked={role === r.k} className={role === r.k ? 'on' : ''} onClick={() => set({ role: r.k })}>{r.t}</button>)}</div></div>}</Form>
      {role === 'student' && u && <MyClasses />}</div>
      <div><section className="pane"><h2>الاشتراك</h2>{u && isSub(u) ? <p>مشترك إلى غاية <b dir="ltr">{until(u.until)}</b>. كل الحلول والأفكار مفتوحة، ولك {a.cfg.sub} رسالة مع الأستاذ الذكي كل يوم.</p> : <p>لك كل يوم حل تمرين واحد أو فكرة واحدة مجانا. الاشتراك يفتح كل الحلول والأفكار.</p>}<a className="btn ghost sm" href="#subscribe">{u && isSub(u) ? 'تمديد الاشتراك' : 'الأسعار وطريقة الدفع'}</a></section>
        {role === 'teacher' && <section className="pane"><h2>أقسامي</h2><p>رمز الانضمام، والواجبات، وتقدم كل تلميذ.</p><a className="btn sm" href="#class">افتح الأقسام</a></section>}
        <section className="pane"><h2>تصميم التطبيق</h2><p>التصميم الحالي: «{design(s.look?.id).name}». غيّر الألوان والخط والورقة والخلفية.</p><a className="btn ghost sm" href="#look"><Icon n="palette" s={18} /> غيّر التصميم</a></section>
        {u && <Devices />}
        {u ? <section className="pane"><h2>هذا الجهاز</h2><p>تقدمك محفوظ في حسابك. اخرج إذا كان الجهاز لا يخصك: يُمحى تقدمك منه ويبقى في حسابك.</p><button className="btn ghost sm" disabled={g.busy} onClick={async () => { if (await g.send(signOut)) go('entry') }}>خروج</button>{!del ? <button className="lnk bad" onClick={() => setDel(true)}>احذف حسابي نهائيا</button> : <Form className="form" send={async () => { if (await g.send(() => remove(pw))) go('entry') }}><p>{role === 'teacher' ? 'يُحذف حسابك وأقسامك وواجباتها.' : 'يُحذف حسابك وتقدمك واشتراكك.'} لا يمكن التراجع.</p><Pass v={pw} on={setPw} /><div className="acts"><button className="btn sm danger" disabled={g.busy}>احذف الحساب</button><button type="button" className="btn ghost sm" onClick={() => setDel(false)}>تراجع</button></div></Form>}{g.note}</section>
          : <section className="pane"><h2>هذا الجهاز</h2><p>تقدمك محفوظ في هذا الجهاز فقط، لأن هذه نسخة دون خادم.</p><Backup /><a className="btn ghost sm" href="#entry">غيّر الدخول: تلميذ أو أستاذ</a></section>}</div></div></>
}
/** لمن لا حساب له: ملف يحمل تقدمه إلى هاتف آخر */
function Backup() {
  const [say, setSay] = useState(''), file = useRef<HTMLInputElement>(null)
  const save = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([backup()], { type: 'application/json' })); a.download = `massar-${day()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); setSay('حُفظت النسخة في تنزيلات الجهاز.') }
  const load = async (f?: File) => { if (!f) return; const ok = f.size < 2e6 && restore(await f.text()); setSay(ok ? 'أضيف التقدم الموجود في النسخة إلى ما في هذا الجهاز.' : 'هذا الملف ليس نسخة من تقدم التطبيق.'); if (file.current) file.current.value = '' }
  return <><p>احفظ نسخة منه لتنقله إلى هاتف آخر، أو قبل مسح بيانات المتصفح.</p><div className="acts" style={{ marginBottom: 14 }}><button className="btn ghost sm" onClick={save}>احفظ نسخة</button><button className="btn ghost sm" onClick={() => file.current?.click()}>استرجع نسخة</button><input ref={file} type="file" accept="application/json,.json" hidden aria-label="ملف النسخة" onChange={(e) => load(e.target.files?.[0])} /></div>{say && <p role="status" className="muted">{say}</p>}</>
}
function Devices() {
  const [xs, setXs] = useState<Device[]>(), n = useAccount().cfg.dev, f = useSend()
  useEffect(() => { let on = true; devices().then((x) => on && setXs(x), () => {}); return () => { on = false } }, [])
  return <section className="pane"><h2>أجهزتي</h2><p>يبقى حسابك مفتوحا في {n === 1 ? 'جهاز واحد' : n === 2 ? 'جهازين' : `${n} أجهزة`}{n > 1 && ' معا'}. إذا دخلت من جهاز آخر خرج وحده أقدم جهاز استعملته.</p>
    {xs && <ul className="olist">{xs.map((x) => <li key={x.id}><span><b>{x.name}</b><small>{x.here ? 'هذا الجهاز' : `آخر استعمال: ${until(x.seen)}`}</small></span>{!x.here && <button className="btn ghost sm" disabled={f.busy} onClick={() => f.send(async () => setXs(await devices(x.id)))}>أخرجه</button>}</li>)}</ul>}{f.note}
    <p className="muted">ترى جهازا لا تعرفه؟ أخرجه، ثم غيّر كلمة السر من «نسيت كلمة السر» برمز الاسترجاع.</p></section>
}
function MyClasses() {
  const [cs, setCs] = useClasses(), [code, setCode] = useState(''), f = useSend()
  return <section className="pane"><h2>قسمي</h2>{cs?.map((c) => <div key={c.id} className="crow"><span><b>{c.name}</b><small>{c.teacher}</small></span><button className="lnk" disabled={f.busy} onClick={() => f.send(async () => setCs(await classes('DELETE', `classes/${c.id}`)))}>غادر القسم</button></div>)}
    <Form className="form" send={() => { f.send(async () => { setCs(await classes('POST', 'join', { code })); setCode('') }) }}><label className="fld"><span>رمز القسم من أستاذك</span><input dir="ltr" required value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" autoCapitalize="characters" /></label><p className="muted">عند الانضمام يرى أستاذ القسم اسمك وتقدمك في التطبيق.</p>{f.note}<button className="btn sm" disabled={f.busy}>انضم</button></Form></section>
}
