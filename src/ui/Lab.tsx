import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { UNITS, tint } from '../content/units'
import { fmt, full, short } from '../lib/format'
import { defaults, type P, type Param, type SimDef } from '../sims/types'
import type { Engine } from '../three/engine'
import { Chart } from './Chart'
import { Icon, Sym } from './bits'
import { MiniCalc } from './Calc'

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
/** حالة المخبر: المقادير، الطبقات، الزمن. المشهد يُرسم في كل إطار والواجهة 15 مرة في الثانية. */
export function useSim(def: SimDef, start?: P, inline = false) {
  const [p, setP] = useState<P>(() => ({ ...defaults(def), ...start })), [L, setL] = useState(() => Object.fromEntries(def.layers.map((l) => [l.key, l.def])))
  const [t, setT] = useState(0), [playing, setPlaying] = useState(() => !!def.timeline && !still()), [speed, setSpeed] = useState(1), [status, setStatus] = useState<'load' | 'ok' | 'fail'>('load')
  const host = useRef<HTMLDivElement>(null), eng = useRef<Engine>(null), now = useRef({ p, L, t: 0 }), seen = useRef(true)
  const max = def.timeline?.max(p) ?? 0
  now.current.p = p; now.current.L = L
  if (now.current.t > max) now.current.t = max
  const draw = useCallback(() => eng.current?.set(now.current.p, now.current.t, now.current.L), [])
  useEffect(draw, [p, L, draw])
  useEffect(() => {
    let dead = false
    import('../three/engine').then(async ({ Engine, loadScene }) => {
      const b = await loadScene(def), at = host.current; if (dead || !at) return // غادر الصفحة قبل أن يكتمل التحميل
      const e = new Engine(at, def, inline); eng.current = e; e.build(b); draw(); setStatus('ok')
    }).catch((e) => { console.error(e); if (!dead) setStatus('fail') })
    const io = new IntersectionObserver(([x]) => (seen.current = x.isIntersecting)); io.observe(host.current!)
    return () => { dead = true; io.disconnect(); eng.current?.dispose(); eng.current = null }
  }, [def, draw, inline])
  useEffect(() => {
    if (!playing || !def.timeline || status !== 'ok') return
    let id = 0, last = performance.now(), ui = 0; const tl = def.timeline
    const f = (n: number) => {
      const dt = Math.max(0, Math.min(0.1, (n - last) / 1000)); last = n
      if (seen.current && !document.hidden) {
        const M = tl.max(now.current.p); let v = now.current.t + (dt / tl.seconds) * M * speed, end = false
        if (v >= M) { if (tl.loop) v %= M; else { v = M; end = true } }
        now.current.t = v; draw()
        if (end) { setT(v); setPlaying(false); return }
        if (n - ui > 66) { ui = n; setT(v) }
      }
      id = requestAnimationFrame(f)
    }
    id = requestAnimationFrame(f); return () => cancelAnimationFrame(id)
  }, [playing, speed, def, draw, status])
  const seek = (v: number) => { now.current.t = Math.max(0, Math.min(max, v)); setT(now.current.t); setPlaying(false); draw() }
  const toggle = () => { if (!playing && now.current.t >= max * 0.999) { now.current.t = 0; setT(0) } setPlaying(!playing) }
  const restart = () => { now.current.t = 0; setT(0); draw(); setPlaying(!still()) }
  const change = (q: P) => { setP((o) => ({ ...o, ...q })) }
  return { def, p, L, setL, t: Math.min(t, max), max, playing, speed, setSpeed, seek, toggle, restart, change, reset: () => setP(defaults(def)), host, eng, status }
}
export type Sim = ReturnType<typeof useSim>

export function Stage({ s, children }: { s: Sim; children?: React.ReactNode }) {
  return <div className="stage" style={tint(UNITS[s.def.unit - 1])}>
    <div className="view" ref={s.host} />
    {s.status === 'load' && <p className="wait">جار تجهيز المشهد…</p>}
    {s.status === 'fail' && <p className="wait">تعذر عرض المشهد ثلاثي الأبعاد على هذا الجهاز (WebGL غير متاح). القراءات والمنحنيات تعمل كالعادة.</p>}
    {children}
  </div>
}
export function Toolbar({ s, full }: { s: Sim; full?: boolean }) {
  const tl = s.def.timeline, SP = [0.25, 0.5, 1, 2]
  return <div className="toolbar" role="toolbar" aria-label="التحكم في المشهد">
    {tl && <><button className="tool main" onClick={s.toggle} aria-label={s.playing ? 'أوقف' : tl.verb ?? 'شغّل'} title={s.playing ? 'أوقف' : tl.verb ?? 'شغّل'}><Icon n={s.playing ? 'pause' : 'play'} /></button>
      <button className="tool" onClick={s.restart} aria-label="أعد من البداية" title="أعد من البداية"><Icon n="restart" /></button>
      <label className="time" dir="ltr"><input type="range" id={`time-${s.def.id}`} min={0} max={1000} value={Math.round((s.t / (s.max || 1)) * 1000)} onChange={(e) => s.seek((+e.target.value / 1000) * s.max)} aria-label={`${tl.sym}${tl.unit ? ` (${tl.unit})` : ''}`} style={{ '--v': `${(100 * s.t) / (s.max || 1)}%` } as React.CSSProperties} /><output><Sym s={tl.sym} /> = {fmt(s.t)} {tl.unit}</output></label>
      <button className="tool txt" onClick={() => s.setSpeed(SP[(SP.indexOf(s.speed) + 1) % 4])} aria-label="سرعة العرض" title="سرعة العرض" dir="ltr">{short(s.speed)}×</button></>}
    {full && <span className="views"><i /><button className="tool txt" onClick={() => s.eng.current?.view('front')}>أمام</button><button className="tool txt" onClick={() => s.eng.current?.view('side')}>جانب</button><button className="tool txt" onClick={() => s.eng.current?.view('top')}>أعلى</button><button className="tool" onClick={() => s.eng.current?.view('home')} aria-label="المنظور الافتراضي" title="المنظور الافتراضي"><Icon n="cube" /></button><button className="tool" onClick={() => s.eng.current?.zoom(0.85)} aria-label="قرّب" title="قرّب"><Icon n="plus" /></button><button className="tool" onClick={() => s.eng.current?.zoom(1.18)} aria-label="بعّد" title="بعّد"><Icon n="minus" /></button></span>}
  </div>
}
export function Field({ d, v, set }: { d: Param; v: number; set: (v: number) => void }) {
  const [txt, setTxt] = useState<string | null>(null), id = `p-${d.key}`
  const snap = (x: number) => +Math.max(d.min, Math.min(d.max, Math.round((x - d.min) / d.step) * d.step + d.min)).toFixed(6)
  // القيمة المكتوبة تؤخذ كما هي (4,7 تبقى 4,7)، والمزلاج وحده يقفز بالخطوات
  const typed = (x: number) => Math.max(d.min, Math.min(d.max, d.int ? Math.round(x) : +x.toPrecision(6)))
  const commit = () => { const x = parseFloat((txt ?? '').replace(',', '.').replace('−', '-')); if (Number.isFinite(x)) set(typed(x)); setTxt(null) }
  if (d.options) return <div className="field"><label htmlFor={id}>{d.label} {d.sym && <Sym s={d.sym} />}</label>
    {d.options.length <= 3 ? <div className="seg" role="radiogroup" aria-label={d.label}>{d.options.map((o, i) => <button key={o} role="radio" aria-checked={v === i} className={v === i ? 'on' : ''} onClick={() => set(i)}>{o}</button>)}</div>
      : <select id={id} value={v} onChange={(e) => set(+e.target.value)}>{d.options.map((o, i) => <option key={o} value={i}>{o}</option>)}</select>}</div>
  return <div className="field num"><label htmlFor={id}>{d.label} {d.sym && <Sym s={d.sym} />}</label>
    <span className="inp" dir="ltr"><input id={id} inputMode="decimal" value={txt ?? full(v)} style={{ width: `${Math.max(4.4, (txt ?? full(v)).length + 0.6)}ch` }} onChange={(e) => setTxt(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key === 'Enter') commit(); const k = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0; if (k) { e.preventDefault(); setTxt(null); set(snap(v + k * d.step * (e.shiftKey ? 10 : 1))) } }} />{d.unit && <i>{d.unit}</i>}</span>
    <input type="range" dir="ltr" id={`${id}-r`} aria-label={d.label || d.sym} min={d.min} max={d.max} step={d.step} value={v} onChange={(e) => set(snap(+e.target.value))} style={{ '--v': `${(100 * (v - d.min)) / (d.max - d.min)}%` } as React.CSSProperties} /></div>
}
export const Readouts = ({ s, n }: { s: Sim; n?: number }) => <dl className="reads">{s.def.readouts(s.p, s.t).slice(0, n).map((r, i) => <div key={i} className={r.hot ? 'hot' : ''}><dt>{r.label} {r.sym && <Sym s={r.sym} />}</dt><dd><bdi dir="auto">{r.value}</bdi>{r.unit && <small dir="auto">{r.unit}</small>}</dd></div>)}</dl>
export function Charts({ s }: { s: Sim }) {
  const cs = s.def.charts(s.p, s.t), [id, setId] = useState(cs[0].id), c = cs.find((x) => x.id === id) ?? cs[0]
  const scrub = s.def.timeline && c.at === undefined
  return <div className="charts"><div className="tabs" role="tablist">{cs.map((x) => <button key={x.id} role="tab" aria-selected={x === c} className={x === c ? 'on' : ''} onClick={() => setId(x.id)}>{x.title}</button>)}{scrub && <span className="hint">اسحب على المنحنى لتحريك المشهد</span>}</div><Chart key={c.id} c={c} x={c.at ?? (s.def.timeline ? s.t : undefined)} onScrub={scrub ? s.seek : undefined} /></div>
}
/** نسخة مدمجة داخل الدرس والصفحة الرئيسية */
export function MiniLab({ def, start, fields = 2, reads = 3 }: { def: SimDef; start?: P; fields?: number; reads?: number }) {
  const s = useSim(def, start, true), ps = useMemo(() => def.params.filter((x) => !x.options).slice(0, fields), [def, fields])
  return <div className="mini"><Stage s={s} /><Toolbar s={s} /><div className="minirow">{(ps.length ? ps : def.params.slice(0, 1)).map((d) => <Field key={d.key} d={d} v={s.p[d.key]} set={(v) => s.change({ [d.key]: v })} />)}</div><Readouts s={s} n={reads} /><MiniCalc s={s} /></div>
}
