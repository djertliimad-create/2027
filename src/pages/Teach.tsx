/** «الأستاذ يشرح»: سبورة تُكتب سطرا سطرا مع صوت الجهاز، للتمارين الصعبة والأفكار والبراهين */
import { use, useEffect, useMemo, useRef, useState } from 'react'
import { UNITS, unit } from '../content/units'
import { EXERCISES, exercise, forStream } from '../lib/catalog'
import { SERVER } from '../lib/account'
import { canOpen, explained, useOpen, useSub } from '../lib/free'
import { taughtOf, type Idea } from '../lib/ideas'
import { loadEx, loadParts, loadUnit } from '../lib/load'
import { talk, pickVoice, readMs, voices, watchVoices } from '../lib/speak'
import { set, useStore } from '../lib/store'
import { NOTES, PROOFS, TALKS, exScenes, ideaScenes, proofScenes, type Line, type Scene } from '../lib/teach'
import { openTutor, useSide } from '../lib/tutor'
import { needTalks } from '../lib/vault'
import { Blocks, Icon, Rich } from '../ui/bits'
import { FreeBar, LockCard } from '../ui/Gate'
import { Came } from '../ui/Ideas'

const RATES = [0.8, 1, 1.2], LABEL: Partial<Record<Line['k'], [string, string]>> = { open: ['bulb', 'فكرة التمرين'], key: ['key', 'المفتاح'], keep: ['check', 'احفظ هذا'] }
/** الصوت العربي في الجهاز. undefined: لم نعرف بعد. null: لا يوجد */
function useVoice() {
  const [v, setV] = useState(() => pickVoice(voices()))
  const [sure, setSure] = useState(!!v)
  useEffect(() => { const f = () => { const x = pickVoice(voices()); if (x) { setV(x); setSure(true) } }, off = watchVoices(f), t = [250, 800, 1500].map((ms, i) => setTimeout(() => { f(); if (i === 2) setSure(true) }, ms)); return () => { off(); t.forEach(clearTimeout) } }, [])
  return sure ? v ?? null : undefined
}
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function Board({ scenes, end }: { scenes: Scene[]; end: React.ReactNode }) {
  const st = useStore().voice ?? { r: 1 }, voice = useVoice(), side = useSide(), mute = !!st.off || voice === null
  const [[s, l], setAt] = useState<[number, number]>([0, 0]), [play, setPlay] = useState(() => !!navigator.userActivation?.hasBeenActive), [over, setOver] = useState(false), now = useRef<HTMLDivElement>(null), tabs = useRef<HTMLElement>(null), moved = useRef(false)
  const lines = scenes[s].lines, last = s === scenes.length - 1 && l === lines.length - 1, to = (a: number, b: number) => { moved.current = true; setOver(false); setAt([a, b]) }
  const next = () => { if (l < lines.length - 1) to(s, l + 1); else if (!last) to(s + 1, 0); else { setPlay(false); setOver(true) } }, prev = () => (over ? setOver(false) : l ? to(s, l - 1) : s ? to(s - 1, scenes[s - 1].lines.length - 1) : to(0, 0))
  const step = useRef(next); step.current = next
  // سطر واحد في كل مرة: ينطقه، ثم وقفة قصيرة، ثم السطر الموالي
  useEffect(() => {
    if (!play || side || (!mute && !voice)) return
    const x = lines[l]; let t: ReturnType<typeof setTimeout> | undefined
    const done = () => { t = setTimeout(() => step.current(), x.k === 'title' ? 900 : x.k === 'board' ? 700 : 500) }
    const stop = mute ? ((t = setTimeout(done, readMs(x.say, st.r))), () => {}) : talk(x.say, { voice: voice!, rate: st.r, done, blocked: () => setPlay(false) })
    return () => { stop(); clearTimeout(t) }
  }, [s, l, play, mute, voice, st.r, side, lines])
  useEffect(() => { if (moved.current || over) now.current?.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }) }, [s, l, over])
  useEffect(() => { const b = tabs.current?.children[s] as HTMLElement | undefined; if (b && moved.current) tabs.current!.scrollTo({ left: b.offsetLeft - tabs.current!.clientWidth / 2 + b.clientWidth / 2, behavior: calm() ? 'auto' : 'smooth' }) }, [s])
  useEffect(() => { const f = (e: KeyboardEvent) => { const el = e.target as Element; if (e.ctrlKey || e.metaKey || e.altKey || el.closest?.('input,textarea,select,dialog,.drawer')) return; if (e.key === ' ' && !el.closest?.('button,a,summary')) { e.preventDefault(); setOver(false); setPlay((v) => !v) } else if (e.key === 'ArrowLeft') step.current(); else if (e.key === 'ArrowRight') back.current() }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [])
  const back = useRef(prev); back.current = prev
  const save = (x: Partial<typeof st>) => set({ voice: { ...st, ...x } }), toggle = () => { if (over) to(0, 0); setPlay(!play) }, live = play && !side
  return <section className="lecture" aria-label="السبورة">
    <header><span className={`tface${live ? ' live' : ''}`}><Icon n="coach" s={26} />{live && !mute && <i aria-hidden="true"><u /><u /><u /></i>}</span><span><b>الأستاذ يشرح</b><small>{over ? 'انتهى الشرح' : voice === undefined && !st.off ? 'يجهز الصوت' : live ? (mute ? 'شرح مكتوب، سطر بعد سطر' : 'يتكلم الآن') : 'متوقف. اضغط زر التشغيل.'}</small></span></header>
    <nav ref={tabs} className="chips tsteps" aria-label="مراحل الشرح">{scenes.map((x, i) => <button key={i} className={i === s ? 'on' : i < s ? 'past' : ''} aria-current={i === s ? 'step' : undefined} onClick={() => to(i, 0)}>{x.t}</button>)}</nav>
    {voice === null && !st.off && <p className="muted novoice">لا يوجد صوت عربي في هذا الجهاز، فالشرح مكتوب فقط. لتسمعه أضف اللغة العربية في إعدادات «تحويل النص إلى كلام».</p>}
    <div className="tboard prose" aria-live={mute ? 'polite' : 'off'}>{lines.slice(0, l + 1).map((x, i) => <div key={`${s}-${i}`} ref={i === l && !over ? now : undefined} className={`tl l-${x.k}${i === l && !over ? ' now' : ''}`}>{LABEL[x.k] && <b className="lab"><Icon n={LABEL[x.k]![0]} s={17} /> {LABEL[x.k]![1]}</b>}<Blocks bs={x.bs} /></div>)}
      {over && <div ref={now} className="tend"><b>انتهى الشرح</b><div className="acts">{end}</div></div>}</div>
    <div className="tbar" role="group" aria-label="التحكم في الشرح">
      <button onClick={prev} disabled={!s && !l} aria-label="السطر السابق"><Icon n="prev" s={24} /></button>
      <button className="go" onClick={toggle} aria-label={live ? 'أوقف' : over ? 'أعد الشرح' : 'شغّل الشرح'}><Icon n={live ? 'pause' : over ? 'restart' : 'play'} s={26} /></button>
      <button onClick={next} disabled={over} aria-label="السطر الموالي"><Icon n="next" s={24} /></button>
      <span className="tcount" dir="ltr">{l + 1} / {lines.length}</span>
      <button className="txt" onClick={() => save({ r: RATES[(RATES.indexOf(st.r) + 1) % RATES.length] })} aria-label={`السرعة ${String(st.r).replace('.', ',')}`}><bdi dir="ltr">×{String(st.r).replace('.', ',')}</bdi></button>
      <button onClick={() => save({ off: st.off ? undefined : 1 })} aria-pressed={!mute} disabled={voice === null} aria-label={mute ? 'شغّل الصوت' : 'أطفئ الصوت'}><Icon n={mute ? 'mute' : 'sound'} s={23} /></button>
    </div></section>
}

/** مفتوح ومعه شرح الأستاذ: في نسخة الخادم يصل الشرح وحده */
const useTalk = (k: string) => { const open = useOpen(k), sub = useSub(); if (SERVER && open && sub) use(needTalks()); return open }
const Gone = () => <p className="aside">لا يوجد شرح بهذا العنوان. <a href="#teach">كل الشروح</a></p>
const Ask = ({ id }: { id: string }) => <button className="btn ghost sm" onClick={() => openTutor(id)}><Icon n="coach" s={18} /> اسأل الأستاذ</button>
function ExTalk({ id }: { id: string }) {
  const s = useStore(), meta = exercise(id), e = meta && use(loadEx([id]))[0], open = useTalk(`ex-${id}`), n = NOTES[id], scenes = useMemo(() => (open && e && n ? exScenes(e, n) : []), [e, n, open]), [wide] = useState(() => innerWidth >= 1080)
  if (!e || !n) return <Gone />
  const hard = forStream(EXERCISES, s.stream).filter((x) => explained(x) && x.unit === e.unit), more = hard[hard.indexOf(meta!) + 1]
  return <article className="teach"><header className="thead" style={{ background: unit(e.unit).color }}><a href={`#ex-${id}`}>التمرين · {unit(e.unit).short}</a><h1>{e.title}</h1></header>
    {!open && <FreeBar />}
    <div className="tcols">{!open && <LockCard k={`ex-${id}`} t={e.title} label="افتح الشرح">شرح الأستاذ لهذا التمرين مقفل: فكرته، ومفتاح كل سؤال من أسئلته الـ {e.steps.length}، ثم الحل سطرا سطرا.</LockCard>}
      <details className="tstate" open={wide || !open}><summary><Icon n="text" s={18} /> نص التمرين</summary><div className="prose"><Blocks bs={e.intro} /><ol>{e.steps.map((q, i) => <li key={i}><Rich s={q.q} /></li>)}</ol></div></details>
      {open && <Board key={id} scenes={scenes} end={<><a className="btn sm" href={`#ex-${id}`}><Icon n="pen" s={18} /> حله وحدك الآن</a>{more && <a className="btn ghost sm" href={`#teach/ex/${more.id}`}>الشرح الموالي: {more.title}</a>}<Ask id={`ex-${id}`} /></>} />}</div></article>
}
function IdeaTalk({ n, j, proof }: { n: number; j: number; proof?: boolean }) {
  const list = unitOk(n) && use(loadUnit(n)) ? taughtOf(n)[proof ? 'proofs' : 'ideas'] : [], x = list[j - 1] as Idea | undefined, open = useTalk(x?.k ?? ''), kind = proof ? 'proof' : 'idea', name = proof ? 'البرهان' : 'الفكرة'
  const scenes = useMemo(() => (!x || !open ? [] : proof ? proofScenes(x, PROOFS[`${n}.${j}`]) : ideaScenes(x, TALKS[`${n}.${j}`])), [x, open])
  if (!x) return <Gone />
  return <article className="teach one"><header className="thead" style={{ background: unit(n).color }}><a href={`#unit-${n}/ideas`}>أهم الأفكار · {unit(n).short}</a><h1><small>{name} {j} من {list.length}</small><Rich s={x.t.replace(/\*\*/g, '')} /></h1></header>
    {x.refs && <Came ids={x.refs} />}
    {!open && <FreeBar />}
    {open ? <Board key={x.k} scenes={scenes} end={<>{list[j] && <a className="btn sm" href={`#teach/${kind}/${n}/${j + 1}`}>{proof ? 'البرهان الموالي' : 'الفكرة الموالية'} <Icon n="next" s={18} /></a>}<a className="btn ghost sm" href={`#unit-${n}/ideas`}>كل أفكار الوحدة</a></>} />
      : <LockCard k={x.k} t={x.t} label={proof ? 'افتح البرهان' : 'افتح الفكرة'}>{proof ? 'هذا البرهان مقفل: سببه أولا، ثم خطواته واحدة واحدة.' : 'هذه الفكرة مقفلة: لماذا هي صحيحة، ومثال بالأرقام، والخطأ الذي يقع فيه التلاميذ.'}</LockCard>}</article>
}
const unitOk = (n: number) => UNITS.some((u) => u.n === n)

const Row = ({ href, k, t, sub, color, i }: { href: string; k: string; t: string; sub: string; color: string; i: string }) => <a className="row" href={`#${href}`}><i className="dot big" style={{ background: color }}><Icon n={i} s={15} /></i><span><b><Rich s={t.replace(/\*\*/g, '')} /></b><small>{sub}</small></span>{!canOpen(k) && <em><Icon n="lock" s={16} /></em>}</a>
function List() {
  use(loadParts())
  const s = useStore(), us = UNITS.filter((u) => u.streams.includes(s.stream)), [u, setU] = useState(us[0].n), hard = forStream(EXERCISES, s.stream).filter(explained), xs = hard.filter((e) => e.unit === u), t = taughtOf(u), c = unit(u).color
  const count = us.reduce((a, x) => a + taughtOf(x.n).ideas.length + taughtOf(x.n).proofs.length, 0)
  return <><header className="top"><h1>الأستاذ يشرح</h1><p>{hard.length} تمرينا صعبا و{count} فكرة وبرهانا، مشروحة على السبورة بالصوت. الأستاذ يبدأ بفكرة التمرين، ثم يعطيك مفتاح كل سؤال، ثم يكتب الحل سطرا سطرا. توقف متى شئت، أو أعد السطر.</p></header><FreeBar />
    <div className="wrap"><div className="chips">{us.map((x) => <button key={x.n} className={u === x.n ? 'on' : ''} aria-pressed={u === x.n} onClick={() => setU(x.n)}>{x.short}</button>)}</div>
      <section><h2>التمارين الصعبة</h2><div className="rows">{xs.map((e) => <Row key={e.id} href={`teach/ex/${e.id}`} k={`ex-${e.id}`} t={e.title} sub={`${e.n} أسئلة${e.source ? ` · ${e.source}` : ''}`} color={c} i="play" />)}</div></section>
      <section><h2>الأفكار</h2><div className="rows">{t.ideas.map((x, i) => <Row key={x.k} href={`teach/idea/${u}/${i + 1}`} k={x.k} t={x.t} sub={`الفكرة ${i + 1}`} color={c} i="play" />)}</div></section>
      {t.proofs.length > 0 && <section><h2>البراهين</h2><div className="rows">{t.proofs.map((x, i) => <Row key={x.k} href={`teach/proof/${u}/${i + 1}`} k={x.k} t={x.t} sub="برهان" color={c} i="play" />)}</div></section>}</div></>
}
export default function TeachPage({ kind, a, b }: { kind?: string; a?: string; b?: string }) {
  if (kind === 'ex') return <ExTalk key={a} id={a ?? ''} />
  if (kind === 'idea' || kind === 'proof') return <IdeaTalk key={`${kind}${a}/${b}`} n={+(a ?? 0)} j={+(b ?? 0)} proof={kind === 'proof'} />
  return <List />
}
