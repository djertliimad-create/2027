import { use, useEffect, useState } from 'react'
import { SERVER, api, orders, redeem, refresh, useAccount } from '../lib/account'
import { plural } from '../lib/coach'
import { EXERCISES } from '../lib/catalog'
import { useSub } from '../lib/free'
import { ideasOf } from '../lib/ideas'
import { loadParts } from '../lib/load'
import { WAYS, badPay, dzd, selling, spaced, tidyPay, ways, type Order, type Pay, type Way } from '../lib/pay'
import { comeBack } from '../lib/route'
import { set, useStore } from '../lib/store'
import { Form, Icon } from '../ui/bits'
import { FreeBar } from '../ui/Gate'
import { Contact, Pass, until, useSend } from './Account'

const STATE = ['ينتظر المراجعة', 'مقبول', 'مرفوض'], days = (n: number) => plural(n, 'يوم', 'يومان', 'أيام')
/** رقم حساب يُنسخ بلمسة: الخطأ في رقم واحد يضيع المال */
function Copy({ label, show, v }: { label: string; show: string; v: string }) {
  const [ok, setOk] = useState(false)
  return <div className="acct"><span><small>{label}</small><b dir="ltr">{show}</b></span><button className="btn ghost sm" onClick={() => navigator.clipboard?.writeText(v).then(() => { setOk(true); setTimeout(() => setOk(false), 2500) }, () => {})}><Icon n={ok ? 'check' : 'copy'} s={18} /> {ok ? 'نُسخ' : 'انسخ'}</button></div>
}
const State = ({ o }: { o: Order }) => <em className={`ost s${o.state}`}>{STATE[o.state]}</em>

export function SubscribePage() {
  const ps = use(loadParts()), ideas = Object.keys(ps).reduce((n, u) => n + ideasOf(+u).length, 0)
  const s = useStore(), a = useAccount(), u = a.user, sub = useSub(), pay = a.cfg.pay, ws = ways(pay), open = selling(pay), [pick, setPick] = useState(() => Math.max(0, pay.plans.findIndex((p) => p.price > 0))), [way, setWay] = useState<Way>('rip'), [ref, setRef] = useState(''), [os, setOs] = useState<Order[]>([]), [sent, setSent] = useState(false), [code, setCode] = useState(''), [ok, setOk] = useState(0), f = useSend(), g = useSend()
  const plan = pay.plans[pick] ?? pay.plans[0], w = ws.includes(way) ? way : ws[0], note = pay.note || a.cfg.plan, wait = os.some((o) => o.state === 0)
  // من ينتظر القبول يعود إلى هذه الصفحة: نسأل الخادم من جديد
  const load = () => { if (SERVER && u) { refresh().catch(() => {}); orders().then(setOs, () => {}) } }
  useEffect(() => { load(); const on = () => { if (document.visibilityState === 'visible') load() }; document.addEventListener('visibilitychange', on); return () => document.removeEventListener('visibilitychange', on) }, [u?.id]) // eslint-disable-line
  return <div className="subpage"><header className="top"><h1>الاشتراك</h1><p>{sub ? (u ? <>اشتراكك مفعّل إلى غاية <b dir="ltr">{until(u.until)}</b>. ما تدفعه الآن يُضاف إلى المدة الباقية.</> : 'أنت تعاين التطبيق كمشترك.') : 'كل يوم حل تمرين واحد أو فكرة واحدة مجانا. الاشتراك يفتح كل الحلول وكل الأفكار.'}</p></header>
    <FreeBar />
    {!SERVER && <section className="pane trial"><h2>هذه نسخة للمعاينة</h2><p>لا يُدفع فيها شيء ولا يُرسل منها شيء. شاهد التطبيق كما يراه:</p><div className="seg" role="radiogroup" aria-label="شاهد التطبيق كما يراه">{([[false, 'غير المشترك'], [true, 'المشترك']] as const).map(([v, l]) => <button key={l} role="radio" aria-checked={!!s.demo === v} className={!!s.demo === v ? 'on' : ''} onClick={() => set({ demo: v ? 1 : undefined })}>{l}</button>)}</div></section>}
    <div className="offers"><section className={`pane${sub ? '' : ' mine'}`}><h2>مجاني</h2><ul className="has"><li><b>كل يوم: حل تمرين واحد أو فكرة واحدة</b></li><li>كل الدروس والملخصات والبيانات والبطاقات</li><li>المخابر ثلاثية الأبعاد والاختبارات القصيرة</li><li>نصوص كل التمارين، والحل بالوقت، والموضوع التجريبي</li><li>{a.cfg.free} رسائل مع الأستاذ الذكي كل يوم</li></ul></section>
      <section className={`pane gold${sub ? ' mine' : ''}`}><h2>مشترك</h2><ul className="has"><li><b>حلول {EXERCISES.length} تمرينا بسلم التنقيط، بلا حد يومي</b></li><li>كل الأفكار والبراهين والأخطاء الشائعة ({ideas})</li><li>حلول التطبيقات المباشرة، ونسخ PDF مع الحل</li><li>للأستاذ: الإجابة النموذجية وسلمها لكل فرض</li><li>{a.cfg.sub} رسالة مع الأستاذ الذكي كل يوم</li></ul></section></div>

    <h2 className="stepname"><i>1</i> اختر المدة</h2>
    <div className="prices" role="radiogroup" aria-label="مدة الاشتراك">{pay.plans.map((p, i) => <button key={i} role="radio" aria-checked={pick === i} disabled={open && !p.price} className={pick === i ? 'on' : ''} onClick={() => setPick(i)}><b>{p.t}</b><span className="dz">{p.price ? <bdi>{dzd(p.price)}</bdi> : <small>السعر لم يُحدد بعد</small>}</span><small>{days(p.days)}</small></button>)}</div>
    {note && <p className="price">{note}</p>}

    <h2 className="stepname"><i>2</i> ادفع</h2>
    <section className="pane payway">{ws.length ? <><p>{plan.price ? <>حوّل <b><bdi>{dzd(plan.price)}</bdi></b> إلى أحد هذين الحسابين</> : 'حسابات الدفع'}{pay.name && <>، باسم <b>{pay.name}</b></>}. تأكد من الاسم الذي يظهر لك قبل التأكيد.</p>
      {pay.rip && <Copy label={`${WAYS.rip}: رقم RIP`} show={spaced(pay.rip)} v={pay.rip} />}{pay.ccp && <Copy label={WAYS.ccp} show={pay.ccp} v={pay.ccp} />}<p className="muted">احتفظ بالوصل: فيه رقم العملية الذي تحتاجه في الخطوة 3.</p></>
      : <><p>هنا يظهر رقم حساب بريدي موب ورقم الحساب البريدي CCP. لم يكتبهما صاحب التطبيق بعد.</p><div className="acct off"><span><small>{WAYS.rip}</small><b dir="ltr">••• ••••• •••••••••• ••</b></span></div><div className="acct off"><span><small>{WAYS.ccp}</small><b dir="ltr">•••••••••• ••</b></span></div></>}
      {pay.contact && <p>سؤال قبل الدفع؟ <Contact c={pay.contact} /></p>}</section>

    <h2 className="stepname"><i>3</i> أرسل رقم العملية</h2>
    <div className="coach"><section className="pane">{!SERVER ? <p>يكتب التلميذ هنا رقم العملية الموجود في الوصل. تصلك في صفحة الإدارة، فتقارنها بحسابك وتضغط «قبول»، فيُفتح اشتراكه وحده.</p>
      : !u ? <><p>أنشئ حسابا أولا، حتى نعرف لمن نفتح الاشتراك.</p><div className="acts"><a className="btn" href="#entry/new" onClick={() => comeBack('subscribe')}>حساب جديد</a><a className="btn ghost" href="#entry" onClick={() => comeBack('subscribe')}>عندي حساب</a></div></>
        : !open ? <p>الدفع غير مفتوح بعد. إن كان عندك رمز اشتراك فاكتبه في الخانة المجاورة.</p>
          : <Form className="form" send={() => { setSent(false); f.send(async () => { setOs(await orders({ plan: pick, way: w, ref, price: plan.price })); setRef(''); setSent(true) }) }}>
            {ws.length > 1 && <div className="fld"><span>دفعت بواسطة</span><div className="seg" role="radiogroup" aria-label="دفعت بواسطة">{ws.map((x) => <button type="button" key={x} role="radio" aria-checked={w === x} className={w === x ? 'on' : ''} onClick={() => setWay(x)}>{x === 'rip' ? 'بريدي موب' : 'CCP'}</button>)}</div></div>}
            <label className="fld"><span>رقم العملية في الوصل</span><input dir="ltr" required minLength={4} maxLength={40} value={ref} onChange={(e) => setRef(e.target.value)} autoComplete="off" autoCapitalize="characters" /><small>{plan.t}، {dzd(plan.price)}. لا ترسل أبدا كلمة السر ولا رقم بطاقتك.</small></label>
            {f.note}{sent && wait && !f.err && <p className="fok" role="status">وصل طلبك. يُفتح اشتراكك بعد أن يتأكد صاحب التطبيق من وصول المبلغ.</p>}<button className="btn" disabled={f.busy || !plan.price}>{f.busy ? 'لحظة…' : 'أرسل الطلب'}</button></Form>}
      {os.length > 0 && <><h3>طلباتك</h3><ul className="olist">{os.map((o) => <li key={o.id}><span><b>{o.plan}، <bdi>{dzd(o.price)}</bdi></b><small>{until(o.at)} · <bdi dir="ltr">{o.ref}</bdi></small></span><State o={o} /></li>)}</ul>{wait ? <button className="lnk" onClick={load}>حدّث الحالة</button> : os[0].state === 2 && <p className="muted">لم نجد هذه العملية في الحساب. راجع الرقم وأعد الإرسال{pay.contact && <>، أو راسلنا: <Contact c={pay.contact} /></>}.</p>}</>}</section>
      <section className="pane"><h2>عندك رمز اشتراك؟</h2>{!SERVER ? <p>لمن دفع نقدا: يعطيه الأستاذ رمزا من صفحة الإدارة، فيكتبه هنا ويُفتح اشتراكه فورا.</p> : !u ? <p>أنشئ حسابا أولا، ثم اكتب الرمز هنا.</p>
        : <Form className="form" send={() => { g.send(async () => { setOk(await redeem(code)); setCode('') }) }}><label className="fld"><span>رمز الاشتراك</span><input dir="ltr" required value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" autoCapitalize="characters" placeholder="XXXX-XXXX-XXXX" /></label>{g.note}{ok > 0 && !g.err && <p className="fok" role="status">تم التفعيل: {days(ok)}.</p>}<button className="btn" disabled={g.busy}>فعّل</button></Form>}</section></div></div>
}

type Row = Order & { name: string; login: string }
interface Admin { codes: string[]; stats: { students: number; teachers: number; subs: number; free: number; income: number }; days: { day: string; n: number; tin: number; tout: number; web: number }[]; orders: Row[]; pay: Pay }
/** لصاحب التطبيق: الطلبات، والأسعار وأرقام الحسابات، والرموز، والاستهلاك. المفتاح لا يُحفظ في الجهاز */
export function AdminPage() {
  const [key, setKey] = useState(''), [n, setN] = useState('10'), [dn, setDn] = useState('30'), [d, setD] = useState<Admin>(), [codes, setCodes] = useState<{ days: string; xs: string[] }>(), f = useSend(), g = useSend(), h = { headers: { authorization: `Bearer ${key}` } }
  if (!SERVER) return <p className="aside">هذه الصفحة تعمل في النسخة المشغلة على خادمك: منها تكتب الأسعار ورقم حسابك، وتقبل طلبات الاشتراك.</p>
  if (!d) return <><header className="top"><h1>إدارة الاشتراكات</h1><p>لصاحب التطبيق فقط.</p></header><Form className="pane form narrow" send={() => { f.send(async () => setD(await api<Admin>('GET', 'admin', undefined, h))) }}><Pass v={key} on={setKey} label="مفتاح الإدارة (ADMIN_KEY)" />{f.note}<button className="btn" disabled={f.busy}>ادخل</button></Form></>
  const wait = d.orders.filter((o) => o.state === 0), old = d.orders.filter((o) => o.state), judge = (o: Row, ok: boolean) => g.send(async () => { try { setD(await api<Admin>('POST', `admin/${o.id}`, { ok }, h)) } catch (x) { setD(await api<Admin>('GET', 'admin', undefined, h)); throw x } })
  return <><header className="top"><h1>إدارة الاشتراكات</h1><p>لصاحب التطبيق فقط.</p></header>
    <section className="pane"><h2>طلبات تنتظرك ({wait.length})</h2><p className="muted">ابحث عن رقم العملية والمبلغ في حسابك قبل القبول. القبول يفتح الاشتراك فورا، ولا تراجع عنه من هنا.</p>{g.note}
      {wait.length ? <ul className="olist">{wait.map((o) => <li key={o.id}><span><b>{o.name} · {o.plan}، <bdi>{dzd(o.price)}</bdi></b><small>{WAYS[o.way]} · رقم العملية <bdi dir="ltr" className="oref">{o.ref}</bdi></small><small>{until(o.at)} · <bdi dir="ltr">{o.login}</bdi></small></span><span className="acts"><button className="btn sm" disabled={g.busy} onClick={() => judge(o, true)}>قبول</button><button className="btn ghost sm" disabled={g.busy} onClick={() => judge(o, false)}>رفض</button></span></li>)}</ul> : <p>لا طلبات جديدة.</p>}
      {old.length > 0 && <details><summary>آخر الطلبات المعالجة ({old.length})</summary><ul className="olist">{old.map((o) => <li key={o.id}><span><b>{o.name} · {o.plan}، <bdi>{dzd(o.price)}</bdi></b><small>{until(o.at)} · <bdi dir="ltr">{o.ref}</bdi></small></span><State o={o} /></li>)}</ul></details>}</section>
    <div className="coach admin"><div><Prices pay={d.pay} save={async (p) => setD(await api<Admin>('PUT', 'admin', p, h))} />
      <Form className="pane form" send={() => { f.send(async () => { const r = await api<Admin>('POST', 'admin', { n: +n, days: +dn }, h); setD(r); setCodes({ days: dn, xs: r.codes }) }) }}><h2>رموز لمن يدفع نقدا</h2><div className="pair"><label className="fld"><span>العدد</span><input type="number" min={1} max={100} value={n} onChange={(e) => setN(e.target.value)} /></label><label className="fld"><span>المدة بالأيام</span><input type="number" min={1} max={400} value={dn} onChange={(e) => setDn(e.target.value)} /></label></div>{f.note}<button className="btn" disabled={f.busy}>أصدر الرموز</button></Form>
      {codes && <section className="pane"><h2>{plural(codes.xs.length, 'رمز', 'رمزان', 'رموز')}، مدة كل واحد {days(+codes.days)}</h2><p className="muted">انسخها الآن: لا تُحفظ في الخادم بشكل يمكن قراءته، ولن تظهر مرة أخرى.</p><textarea className="codes" dir="ltr" readOnly rows={Math.min(12, codes.xs.length)} value={codes.xs.join('\n')} aria-label="الرموز" /><button className="btn ghost sm" onClick={() => navigator.clipboard?.writeText(codes.xs.join('\n'))}><Icon n="copy" s={18} /> انسخ الكل</button></section>}</div>
      <div><section className="pane"><h2>المستعملون</h2><ul className="has"><li>التلاميذ: {d.stats.students}</li><li>الأساتذة: {d.stats.teachers}</li><li>المشتركون الآن: {d.stats.subs}</li><li>مجموع الطلبات المقبولة في 30 يوما: <bdi>{dzd(d.stats.income)}</bdi></li><li>رموز لم تُستعمل: {d.stats.free}</li></ul></section>
        <People h={h} />
        <section className="pane"><h2>رسائل الأستاذ الذكي</h2>{d.days.length ? <div className="scroll"><table><thead><tr><th>اليوم</th><th>الرسائل</th><th>بحث في الويب</th><th>tokens الدخل</th><th>tokens الخرج</th></tr></thead><tbody>{d.days.map((x) => <tr key={x.day}><td>{x.day}</td><td>{x.n}</td><td>{x.web}</td><td>{x.tin}</td><td>{x.tout}</td></tr>)}</tbody></table></div> : <p>لا رسائل بعد.</p>}<p className="muted">على عدد tokens وعدد عمليات البحث يُحسب ثمن الخدمة عند مزود الذكاء الاصطناعي.</p></section></div></div></>
}
interface Person { id: string; name: string; login: string; role: string; until: number; created: number; devs: number; seen: number | null; ref: string | null }
/** البحث عن حساب ومساعدة صاحبه: رمز استرجاع جديد، أيام إضافية أو إيقاف، وإخراج الأجهزة */
function People({ h }: { h: RequestInit }) {
  const [t, setT] = useState(''), [xs, setXs] = useState<Person[]>(), [id, setId] = useState(''), [n, setN] = useState('30'), [sure, setSure] = useState(''), [done, setDone] = useState<{ id: string; say: string; code?: string }>(), f = useSend(), g = useSend()
  const act = (x: Person, a: 'code' | 'days' | 'stop' | 'out', say: string) => g.send(async () => { setDone(undefined); const r = await api<{ users: Person[]; recovery?: string }>('POST', 'admin/user', { id: x.id, act: a, days: +n }, h); setXs((ys) => ys?.map((y) => r.users.find((z) => z.id === y.id) ?? y)); setSure(''); setDone({ id: x.id, say, code: r.recovery }) })
  const risky = (x: Person, a: 'stop' | 'out', l: string, say: string) => (sure === a ? <button className="btn sm danger" disabled={g.busy} onClick={() => act(x, a, say)}>نعم، {l}</button> : <button className="btn ghost sm" disabled={g.busy} onClick={() => setSure(a)}>{l}</button>)
  return <section className="pane"><h2>حساب تلميذ أو أستاذ</h2><Form className="form" send={() => { f.send(async () => { setId(''); setDone(undefined); const r = await api<{ users: Person[] }>('POST', 'admin/find', { q: t }, h); setXs(r.users); if (r.users.length === 1) setId(r.users[0].id) }) }}><label className="fld"><span>الاسم أو البريد أو رقم الهاتف</span><input type="search" required minLength={2} value={t} onChange={(e) => setT(e.target.value)} autoComplete="off" /></label>{f.note}<button className="btn sm" disabled={f.busy}>ابحث</button></Form>
    {xs && (xs.length ? <ul className="olist people">{xs.map((x) => { const on = id === x.id, sub = x.until > Date.now(); return <li key={x.id}><span><b>{x.name}</b><small><bdi dir="ltr">{x.login}</bdi> · {x.role === 'teacher' ? 'أستاذ' : 'تلميذ'}</small><small>{sub ? `مشترك إلى ${until(x.until)}` : 'غير مشترك'}</small></span><button className="btn ghost sm" aria-expanded={on} onClick={() => { setId(on ? '' : x.id); setSure(''); setDone(undefined) }}>{on ? 'أغلق' : 'افتح'}</button>
      {on && <div className="person"><small>أنشئ في {until(x.created)}{x.seen ? ` · آخر استعمال ${until(x.seen)}` : ''} · {x.devs ? plural(x.devs, 'جهاز مفتوح', 'جهازان مفتوحان', 'أجهزة مفتوحة') : 'لا جهاز مفتوح'}{x.ref && <> · آخر عملية دفع <bdi dir="ltr" className="oref">{x.ref}</bdi></>}</small>
        <h3>نسي كلمة السر وضاع رمزه</h3><p className="muted">تأكد أولا أنه صاحب الحساب: اتصل بالرقم المسجل، أو اسأله عن رقم عملية الدفع. الرمز القديم يتوقف عند إصدار الجديد.</p><button className="btn sm" disabled={g.busy} onClick={() => act(x, 'code', 'أرسل له هذا الرمز وحده. يكتبه في «نسيت كلمة السر» ويختار كلمة سر جديدة. لن يظهر الرمز مرة أخرى.')}>أصدر رمز استرجاع جديد</button>
        <h3>اشتراكه</h3><div className="acts"><label className="fld days"><span>أيام إضافية</span><input type="number" min={1} max={400} value={n} onChange={(e) => setN(e.target.value)} /></label><button className="btn sm" disabled={g.busy || !(+n > 0)} onClick={() => act(x, 'days', 'أضيفت الأيام إلى اشتراكه.')}>أضف الأيام</button>{sub && risky(x, 'stop', 'أوقف الاشتراك', 'أوقف اشتراكه الآن.')}</div>
        <h3>أجهزته</h3><p className="muted">إذا مُنع من الدخول لكثرة الأجهزة، أو دخل غيره إلى حسابه.</p><div className="acts">{risky(x, 'out', 'أخرج كل الأجهزة', 'خرج الحساب من كل الأجهزة. يدخل صاحبه من جديد بكلمة السر.')}</div>
        {g.note}{done?.id === x.id && <div role="status">{done.code && <b className="code" dir="ltr">{done.code}</b>}<p className="fok">{done.say}</p></div>}</div>}</li> })}</ul> : <p role="status">لا حساب بهذا الاسم أو الرقم.</p>)}</section>
}
/** الأسعار وأرقام الحسابات: تُكتب هنا، لا في ملفات التطبيق */
function Prices({ pay, save }: { pay: Pay; save(p: Pay): Promise<unknown> }) {
  const [p, setP] = useState(() => ({ ...pay, plans: pay.plans.map((x) => ({ t: x.t, days: String(x.days), price: x.price ? String(x.price) : '' })) })), [ok, setOk] = useState(false), f = useSend()
  const put = (x: Partial<typeof p>) => { setOk(false); setP({ ...p, ...x }) }, row = (i: number, x: Partial<(typeof p.plans)[number]>) => put({ plans: p.plans.map((y, j) => (j === i ? { ...y, ...x } : y)) })
  const field = (k: 'name' | 'rip' | 'ccp' | 'contact', l: string, ph: string, ltr = true) => <label className="fld"><span>{l}</span><input dir={ltr ? 'ltr' : undefined} value={k === 'rip' ? spaced(p.rip) : p[k]} placeholder={ph} maxLength={k === 'contact' ? 160 : 60} onChange={(e) => put({ [k]: e.target.value })} autoComplete="off" /></label>
  return <Form className="pane form" send={() => { f.send(async () => { const v = tidyPay(p), x = badPay(v); if (x) throw { rip: 'رقم RIP يتكون من 20 رقما. راجعه رقما رقما.', ccp: 'رقم الحساب البريدي قصير. راجعه مع المفتاح.', contact: 'اكتب رابطا يبدأ بـ https:// أو رقم هاتف.' }[x]; await save(v); setOk(true) }) }}><h2>الأسعار وطريقة الدفع</h2><p className="muted">ما تكتبه هنا يراه التلميذ في صفحة الاشتراك. عرض بلا سعر لا يُباع.</p>
    <div className="ptab"><span>العرض</span><span>الأيام</span><span>السعر (دج)</span>{p.plans.map((x, i) => [<input key={`t${i}`} aria-label={`اسم العرض ${i + 1}`} value={x.t} maxLength={40} onChange={(e) => row(i, { t: e.target.value })} />, <input key={`d${i}`} aria-label={`أيام العرض ${i + 1}`} inputMode="numeric" value={x.days} onChange={(e) => row(i, { days: e.target.value })} />, <input key={`p${i}`} aria-label={`سعر العرض ${i + 1}`} inputMode="numeric" value={x.price} onChange={(e) => row(i, { price: e.target.value })} />])}</div>
    {p.plans.length < 4 && <button type="button" className="lnk" onClick={() => put({ plans: [...p.plans, { t: '', days: '30', price: '' }] })}>أضف عرضا</button>}
    {field('name', 'الاسم على الحساب', 'كما يظهر عند التحويل', false)}{field('rip', 'رقم RIP لبريدي موب (20 رقما)', '007 99999 ………… ……')}{field('ccp', 'رقم CCP مع المفتاح', '………… clé ……')}{field('contact', 'للأسئلة: رابط أو رقم هاتف', 'https://t.me/…')}
    <label className="fld"><span>ملاحظة (اختياري)</span><textarea className="codes note" rows={2} maxLength={600} value={p.note} onChange={(e) => put({ note: e.target.value })} /></label>{f.note}{ok && <p className="fok" role="status">حُفظت، ويراها التلاميذ الآن.</p>}<button className="btn" disabled={f.busy}>احفظ</button></Form>
}
