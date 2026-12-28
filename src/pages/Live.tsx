/** الأوراق الحية: فهرسها حسب الوحدة، والورقة الواحدة مع الرابط والنسخ المطبوعة وأدوات الأستاذ */
import { use, useRef, useState } from 'react'
import { UNITS, unit as unitOf } from '../content/units'
import { LIST, livesOf, liveKey, loadLive, metaOf, type Meta } from '../live'
import { asked, fresh, lines, pack, solve, text, type Live, type P, words } from '../live/kit'
import { Blank, Full, Key, Rows, Statement, useSheet, type SheetState } from '../live/LiveSheet'
import { Plot, type Graph } from '../live/Plot'
import { plural } from '../lib/coach'
import { useOpen } from '../lib/free'
import { blank, keep } from '../lib/mine'
import { num } from '../lib/num'
import { go } from '../lib/route'
import { useStore } from '../lib/store'
import { FreeBar } from '../ui/Gate'
import { Icon, M, Rich } from '../ui/bits'
import { Paper } from '../ui/Sheet'

const FRAMED = (() => { try { return self !== top } catch { return true } })(), AB = ['أ', 'ب', 'ج', 'د']
const sheets = (n: number) => plural(n, 'ورقة', 'ورقتان', 'أوراق')
/** كل الأوراق، وأدوات كل وحدة أولا */
function Index({ teacher, n }: { teacher: boolean; n?: number }) {
  const live = useStore().live ?? {}
  return <div className="lvix"><header className="phead"><small>{n ? `الوحدة ${n}: ${unitOf(n).title}` : `${sheets(LIST.length)} لسبع وحدات`}</small><h1>الأوراق الحية</h1><p className="lead0">{teacher ? 'كل تطبيق ورقة بيضاء تتحكم في أعدادها: غيّر المعطيات، أو اطلب أعدادا جديدة، فيُعاد حساب الحل والجداول والبيان. ثم اطبع نسختين مختلفتين، أو أرسل الرابط إلى قسمك، أو ضعها في ورقة الفرض.' : 'كل تطبيق ورقة بيضاء تتحكم في أعدادها: غيّر المعطيات واكتب جوابك، ثم قارن مع الحل الذي أُعيد حسابه بأعدادك.'}</p></header>
    <nav className="chips" aria-label="الوحدات"><a href="#live" className={n ? '' : 'on'} aria-current={n ? undefined : 'page'}>كل الوحدات</a>{UNITS.map((u) => <a key={u.n} href={`#live/u${u.n}`} className={u.n === n ? 'on' : ''} aria-current={u.n === n ? 'page' : undefined}>{u.short}</a>)}</nav>
    {UNITS.filter((u) => !n || u.n === n).map((u) => { const xs = livesOf(u.n); return <section key={u.n} className="lvu" style={{ '--uc': u.color, '--us': u.stage, '--ud': u.deep } as React.CSSProperties}><h2><i>{u.n}</i><span>{u.title}</span><small>{sheets(xs.length)}</small></h2><ul>{xs.map((m) => <li key={m.id}><a href={`#live/${m.id}`}><b><Rich s={m.t} /></b><small>{m.tool ?? (m.app ? `التطبيق ${m.app}` : 'من أهم الأفكار')}</small>{live[m.id] && <em>بأعدادك</em>}</a></li>)}</ul></section> })}</div>
}
const PAL: Record<string, string> = { ink: '#1c2a2b', mut: '#5b6a6b', axis: '#c3d2cd', panel: '#ffffff', fill: '#eff4f2', s1: '#2b72b4', s2: '#c06325', s3: '#049675', s4: '#a12e39', s5: '#7862bf', water: '#93c1de' }
/** الرسم كما هو على الشاشة، صورة مستقلة بألوان الطباعة */
function shot(el: Element | null) {
  const s = el?.querySelector('svg'); if (!s) return undefined
  const c = s.cloneNode(true) as SVGSVGElement; c.querySelectorAll('.cur,.grab').forEach((x) => x.remove()); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('font-family', 'Arial,sans-serif'); const [, , w, h] = c.getAttribute('viewBox')!.split(' '); c.setAttribute('width', w); c.setAttribute('height', h)
  return `data:image/svg+xml;utf8,${encodeURIComponent(c.outerHTML.replace(/var\(--(\w+)\)/g, (_, k: string) => PAL[k] ?? '#1c2a2b').replace(/\d+\.\d{3,}/g, (x) => (+x).toFixed(1)))}`
}
/** على الورق لا نقطة متحركة ولا مقبض */
const flat = (g: Graph): Graph => ({ ...g, still: true, tan: undefined, grab: undefined })
/** نسخ للطباعة: نفس التمرين بأعداد مختلفة، بلا اسم أستاذ ولا علامة، ثم الأجوبة */
function Versions({ m, h, free, close }: { m: Meta; h: SheetState; free: boolean; close: () => void }) {
  const [n, setN] = useState(2), [key, setKey] = useState<'no' | 'num' | 'all'>('num'), [seed, setSeed] = useState(1), l = h.l, [graph, setGraph] = useState(() => /بيان|منحنى|مخطط|شاشة|نرسم|الرسم|الشكل/.test(words(l, h.p)))
  const vs = Array.from({ length: n }, (_, i) => (i ? fresh(l, seed * 10 + i, h.p) : h.p)).flatMap((p) => { const r = solve(l, p); return r.o ? [{ p, o: r.o }] : [] }), tag = (i: number) => (n > 1 ? `النسخة ${AB[i]}` : '')
  return <div className="lvpr"><div className="mbar np"><div className="seg" role="radiogroup" aria-label="عدد النسخ">{[1, 2, 3, 4].map((k) => <button key={k} role="radio" aria-checked={n === k} className={n === k ? 'on' : ''} onClick={() => setN(k)}>{plural(k, 'نسخة', 'نسختان', 'نسخ')}</button>)}</div>
    <div className="seg" role="radiogroup" aria-label="ورقة الأجوبة">{([['no', 'بلا أجوبة'], ['num', 'النتائج'], ['all', 'الحل كاملا']] as const).map(([k, t]) => <button key={k} role="radio" aria-checked={key === k} disabled={!free && k !== 'no'} className={(free ? key : 'no') === k ? 'on' : ''} onClick={() => setKey(k)}>{t}</button>)}</div>
    <label className="chk"><input type="checkbox" checked={graph} onChange={(e) => setGraph(e.target.checked)} /> البيان في ورقة التلميذ</label>{n > 1 && <button className="btn ghost sm" onClick={() => setSeed(seed + 1)}><Icon n="restart" s={17} /> أعداد أخرى</button>}{FRAMED ? <small>الطباعة لا تعمل داخل المعاينة. افتح التطبيق في نافذته.</small> : <button className="btn sm" onClick={() => print()}>اطبع</button>}<button className="btn ghost sm" onClick={close}>عد إلى الورقة</button></div>
    {vs.map((v, i) => <article key={i} className="prose exsheet lvsheet lv"><header><p><span><Rich s={m.t} /></span><b>{tag(i)}</b></p></header><Statement l={l} p={v.p} hide={h.s.hide} />{v.o.given && <Rows rs={v.o.given} />}{(v.o.pic || (graph && v.o.g)) && <div className="lvone">{v.o.pic && <div className="lvpic">{v.o.pic(false, true)}</div>}{graph && v.o.g && <Plot g={flat(v.o.g)} />}</div>}<Blank o={v.o} /></article>)}
    {free && key === 'num' && <article className="prose exsheet lvsheet lv"><header><p><span>النتائج</span><b><Rich s={m.t} /></b></p></header><Results l={l} vs={vs} tag={tag} /></article>}
    {free && key === 'all' && vs.map((v, i) => <article key={`k${i}`} className="prose exsheet lvsheet lv"><header><p><span>الحل: <Rich s={m.t} /></span><b>{tag(i)}</b></p></header><Statement l={l} p={v.p} hide={[]} />{(v.o.g || v.o.pic) && <div className="lvone">{v.o.pic && <div className="lvpic">{v.o.pic(true)}</div>}{v.o.g && <Plot g={flat(v.o.g)} sol />}</div>}<Key o={v.o} /></article>)}</div>
}
/** جدول واحد يصحح به الأستاذ كل النسخ */
const Results = ({ vs, tag }: { l: Live; vs: { p: P; o: ReturnType<Live['do']> }[]; tag: (i: number) => string }) => { const all = vs.map((v) => v.o.qs.map(asked)), most = (xs: number[]) => Array.from({ length: Math.max(0, ...xs) }, (_, i) => i), rows = most(all.map((q) => q.length)).flatMap((i) => most(all.map((q) => q[i]?.length ?? 0)).map((j) => ({ i, j, sym: all.map((q) => q[i]?.[j]?.sym).find(Boolean)! }))); return <div className="scroll"><table><thead><tr><th>السؤال</th><th>المقدار</th>{vs.map((_, i) => <th key={i}>{tag(i) || 'القيمة'}</th>)}</tr></thead><tbody>{rows.map((r, k) => <tr key={k}><td>{r.i + 1}</td><td><M t={r.sym} /></td>{vs.map((_, i) => { const t = all[i][r.i]?.[r.j]; return <td key={i}>{t ? <M t={`${num(t.v, 3)}${t.unit && `\\,${t.unit}`}`} /> : ''}</td> })}</tr>)}</tbody></table></div> }

function One({ m, code }: { m: Meta; code?: string }) {
  const s = useStore(), teacher = s.role === 'teacher', h = useSheet(m, code), free = useOpen(liveKey(m)), u = unitOf(m.n), [view, setView] = useState(false), [msg, setMsg] = useState(''), box = useRef<HTMLDivElement>(null), xs = livesOf(m.n), i = xs.indexOf(m)
  const link = `${location.href.split('#')[0]}#live/${m.id}/${pack(h.l, h.s)}`
  const copy = async () => { try { await navigator.clipboard.writeText(link); setMsg('نُسخ الرابط. من يفتحه يجد الورقة بأعدادك.') } catch { setMsg(link) } }
  const add = () => { const r = solve(h.l, h.p); if (!r.o) return; const e = { ...blank(m.n), title: m.t, intro: [text(h.l, h.p, h.s.hide), ...(r.o.given ? [lines(r.o.given)] : [])].join('\n'), qs: r.o.qs.map((q) => ({ q: q.q, a: free ? lines(q.a) : '' })), img: shot(box.current?.querySelector('.lvg') ?? null) }; keep(e); setMsg('added') }
  if (view) return <Versions m={m} h={h} free={free} close={() => setView(false)} />
  return <div className="doc wide"><div className="dmain" ref={box}><nav className="lvnav np" aria-label="أوراق الوحدة"><a href={`#unit-${m.n}/apps`}><Icon n="prev" s={17} /> تطبيقات {u.short}</a><div className="chips">{xs.map((x) => <a key={x.id} href={`#live/${x.id}`} className={x === m ? 'on' : ''} aria-current={x === m ? 'page' : undefined}><Rich s={x.t} /></a>)}</div></nav>
    <FreeBar />
    <Paper n={m.n} tag="ورقة حية" title={m.t} link={<a href="#live">كل الأوراق الحية</a>}><Full m={m} h={h} teacher={teacher} /></Paper>
    <section className="lvt np"><h2>{teacher ? 'أدوات الأستاذ' : 'هذه الورقة لك'}</h2><div className="acts"><button className="btn sm" onClick={() => { setView(true); scrollTo(0, 0) }}>{teacher ? 'نسخ للطباعة بأعداد مختلفة' : 'اطبع الورقة'}</button><button className="btn ghost sm" onClick={copy}><Icon n="copy" s={17} /> انسخ رابط الورقة</button>{teacher && <button className="btn ghost sm" onClick={add}><Icon n="plus" s={17} /> أضفها إلى تماريني</button>}</div>
      {teacher && <label className="chk"><input type="checkbox" checked={h.s.nosol} onChange={h.nosol} /> أخف الحل عن التلميذ في الرابط</label>}{teacher && <p className="muted">زر «أخف» أمام كل معطى يحذفه من نص التلميذ. مثلا: أخف القيمة واطلب إيجادها من البيان.</p>}
      {msg && <p role="status" className="lvmsg">{msg === 'added' ? <>أُضيفت إلى «تماريني»{free ? '' : ' بلا أجوبة (افتح الحل أولا لتُنسخ الأجوبة)'}. تجدها عند إضافة تمرين في <button className="lkin" onClick={() => go('maker')}>ورقة الفرض</button>.</> : msg}</p>}</section>
    <div className="upnext">{xs[i - 1] ? <a className="btn ghost" href={`#live/${xs[i - 1].id}`}><Icon n="prev" /><Rich s={xs[i - 1].t} /></a> : <span />}{xs[i + 1] && <a className="btn ghost" href={`#live/${xs[i + 1].id}`}><Rich s={xs[i + 1].t} /><Icon n="next" /></a>}</div></div></div>
}
export default function LivePage({ id, code }: { id?: string; code?: string }) {
  const m = metaOf(id ?? ''), n = UNITS.find((u) => id === `u${u.n}`)?.n, teacher = useStore().role === 'teacher'
  if (m) use(loadLive(m.n))
  return !id || n ? <Index teacher={teacher} n={n} /> : m ? <One key={m.id + (code ?? '')} m={m} code={code} /> : <p className="aside">هذه الورقة غير موجودة. <a href="#live">كل الأوراق الحية</a></p>
}
