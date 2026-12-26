import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { UNITS, unit } from '../content/units'
import { KINDS, search, searchVideos, type Hit, type Kind } from '../lib/search'
import { go } from '../lib/route'
import { useStore } from '../lib/store'
import { useSub } from '../lib/free'
import { ask, useEngine } from '../lib/tutor'
import type { Video } from '../lib/videos'
import { Extra, Form, Icon, M, Rich } from '../ui/bits'

export const link = (q: string) => `search/${encodeURIComponent(q)}`
/** يفتح محادثة عامة ويرسل السؤال */
export const askAbout = (q: string) => { ask('', q); go('coach/ask') }
const TRY: [string, string[]][] = [['بالعربية', ['زمن نصف العمر', 'قانون كبلر الثالث', 'تمرين عن القذيفة', 'برهان عبارة السرعة الحدية']], ['بالفرنسية', ['condensateur', 'demi-vie', 'dosage acide base', 'vitesse limite']], ['برمز أو صيغة', ['τ', 't1/2', 'CH3COOH', 'pKa']]]
const STEP = 12
export function Result({ h }: { h: Hit }) {
  const { d } = h, sub = useSub(), u = d.unit ? unit(d.unit) : undefined, where = d.kind === 'lesson' && d.ref.includes('/') ? d.sub.replace(/ [A-Za-zÀ-ÿ].*$/, '') : d.kind === 'term' || d.kind === 'lab' ? d.sub : d.kind === 'ex' && d.sub ? d.sub : ''
  return <li><a className="res" href={`#${d.ref}`}><i className="dot" style={{ background: u?.color ?? 'var(--soft)' }} /><span className="rb"><b><Rich s={d.title} /></b><small><em>{KINDS[d.kind]}</em>{u && <> · {u.short}</>}{where && <> · <bdi>{where}</bdi></>}{d.extra && <> <Extra /></>}</small>{d.tex ? <M t={d.tex} d /> : d.lock && !sub ? <span className="rl"><Icon n="lock" s={15} /> {d.ref.includes('/apps') ? 'السؤال مفتوح، والحل للمشترك أو مجانيك اليوم.' : 'العنوان مفتوح، والشرح للمشترك أو مجانيك اليوم.'}</span> : h.line && <span className="rl"><Rich s={h.line} /></span>}</span></a></li>
}
function Videos({ q }: { q: string }) {
  const [m, setM] = useState<{ VIDEOS: Video[] }>(), [err, setErr] = useState(false)
  useEffect(() => { let on = true; import('../lib/videos').then((x) => on && setM(x), () => on && setErr(true)); return () => { on = false } }, [])
  const vs = useMemo(() => (m ? searchVideos(m.VIDEOS, q) as Video[] : []), [m, q])
  return <section className="svid"><h2>فيديوهات</h2>{err ? <p className="muted">تعذر تحميل قائمة الفيديوهات. تحقق من الاتصال.</p> : !m ? <p className="muted">لحظة…</p> : <>{vs.length > 0 && <div className="rows">{vs.map((v) => <a key={v.id} className="row vid" target="_blank" rel="noopener" href={`https://www.youtube.com/${v.list ? 'playlist?list=' : 'watch?v='}${v.id}`}><i className="play" style={{ background: v.unit ? unit(v.unit).color : 'var(--s1)' }}><Icon n={v.list ? 'list' : 'play'} s={18} /></i><span><b>{v.title}</b><small><bdi>{v.by}</bdi>{v.len && <> · {v.list ? `${v.len} فيديو` : <bdi dir="ltr">{v.len}</bdi>}</>}</small></span></a>)}</div>}
    <a className="btn ghost sm" target="_blank" rel="noopener" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(q + ' 3 ثانوي فيزياء بكالوريا الجزائر')}`}>{vs.length ? 'المزيد على يوتيوب' : 'ابحث عنه في يوتيوب'}</a></>}</section>
}
/** خانة البحث وحدها: في الرئيسية */
export function SearchBox() {
  const [q, setQ] = useState('')
  return <Form className="sform" send={() => { go(q.trim() ? link(q.trim()) : 'search') }}><Icon n="search" /><input type="search" id="hq" value={q} onChange={(x) => setQ(x.target.value)} placeholder="ابحث: قانون، تجربة، برهان، تمرين…" aria-label="ابحث في كل المحتوى" /><button className="btn sm">ابحث</button></Form>
}
export function SearchPage({ q: q0 }: { q: string }) {
  const s = useStore(), e = useEngine(), [q, setQ] = useState(q0), [kind, setKind] = useState<Kind>(), [un, setUn] = useState(0), [n, setN] = useState(STEP), box = useRef<HTMLInputElement>(null)
  const dq = useDeferredValue(q.trim()), typing = dq !== q0.trim(), r = useMemo(() => (dq ? search(dq, { stream: s.stream, unit: un || undefined, typing, n: 120 }) : undefined), [dq, un, s.stream, typing])
  useEffect(() => { setQ(q0); setKind(undefined); setUn(0); setN(STEP) }, [q0])
  useEffect(() => { if (!q0 && matchMedia('(hover:hover)').matches) box.current?.focus() }, [q0])
  const all = Object.values(r?.count ?? {}).reduce((a, b) => a + b, 0), k = kind && r?.count[kind] ? kind : undefined, hits = r?.hits.filter((h) => !k || h.d.kind === k) ?? [], can = e === 'server' || e === 'sample'
  return <><header className="top"><h1>البحث</h1><Form className="sform" send={() => { const v = q.trim(); if (v) { go(link(v)); box.current?.blur() } }}><Icon n="search" /><input ref={box} type="search" id="sq" value={q} onChange={(x) => { setQ(x.target.value); setN(STEP) }} placeholder="فكرة، قانون، رمز، أو كلمة بالفرنسية" aria-label="ابحث في كل المحتوى" /><button className="btn sm">ابحث</button></Form></header>
    {!r ? <div className="stry"><p>يبحث في نص الدروس والملخصات والتمارين والقوانين والمصطلحات، ويفتح لك الفقرة نفسها. يفهم الأخطاء الكتابية والرموز، ويعمل دون إنترنت.</p>{TRY.map(([l, xs]) => <div key={l}><h2>{l}</h2><div className="chips">{xs.map((x) => <a key={x} href={`#${link(x)}`}><bdi>{x}</bdi></a>)}</div></div>)}</div>
      : <div className="sgrid"><div>
        <div className="sbar"><div className="chips" role="group" aria-label="نوع النتائج"><button className={!k ? 'on' : ''} aria-pressed={!k} onClick={() => setKind(undefined)}>الكل <small>{all}</small></button>{(Object.keys(KINDS) as Kind[]).filter((x) => r.count[x]).map((x) => <button key={x} className={k === x ? 'on' : ''} aria-pressed={k === x} onClick={() => { setKind(x); setN(STEP) }}>{KINDS[x]} <small>{r.count[x]}</small></button>)}</div>
          <select aria-label="الوحدة" value={un} onChange={(x) => setUn(+x.target.value)}><option value={0}>كل الوحدات</option>{UNITS.map((u) => <option key={u.n} value={u.n}>{u.short}</option>)}</select></div>
        {r.q.fixed.length > 0 && all > 0 && <p className="muted">لم نجد كل الكلمات كما كُتبت، فعرضنا أقرب الكلمات إليها.</p>}
        <ul className="results" aria-live="polite">{hits.slice(0, n).map((h) => <Result key={h.d.ref} h={h} />)}</ul>
        {hits.length > n && <button className="btn ghost" onClick={() => setN(n + STEP * 2)}>اعرض المزيد <small>بقي {hits.length - n}</small></button>}
        {!all && <div className="aside"><p>لا نتائج لـ «<bdi>{dq}</bdi>» {un ? 'في هذه الوحدة' : 'في محتوى التطبيق'}. جرّب كلمة واحدة، أو اسم القانون، أو الرمز.</p></div>}</div>
        <aside><section className="pane askcard"><Icon n="coach" s={26} /><h2>اسأل الأستاذ عن هذا</h2>{can ? <><p>يقرأ هذه الفقرات أولا، ثم يشرح لك ويذكر من أين أخذ.</p><button className="btn" onClick={() => askAbout(dq)}>اسأله: «<bdi>{dq.length > 34 ? dq.slice(0, 34) + '…' : dq}</bdi>»</button></> : e === 'login' ? <><p>سجّل الدخول ليشرح لك الأستاذ الذكي هذه النتائج.</p><a className="btn sm" href="#entry">دخول</a></> : e === 'wait' ? <p>لحظة…</p> : <p>الأستاذ الذكي غير متصل في هذه النسخة. البحث يعمل كاملا دونه.</p>}</section>
          <Videos q={dq} /></aside></div>}</>
}
