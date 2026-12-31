import type { CSSProperties, ReactNode } from 'react'
import { tint, unit } from '../content/units'
import { clean, CORNERS, DESIGNS, design, FONTS, HUES, modeOf, paperOf, PATS, SHEETS, SIZES, vars, type Look, type Mode } from '../lib/look'
import { hex } from '../lib/oklch'
import { get, set, useStore } from '../lib/store'
import { useNight } from '../lib/night'
import { Icon, M } from '../ui/bits'

const change = (p: Partial<Look>) => set((s) => ({ look: { ...(s.look ?? { id: DESIGNS[0].id }), ...p } }))
/** تصميم جديد يأتي كاملا. الوضع وحجم الكتابة راحة للعين، فيبقيان كما اختارهما */
const wear = (id: string) => { const { mode, size } = get().look ?? { id }; set({ look: { id, ...(mode && { mode }), ...(size && { size }) } }) }
/** ما لا يذكره كل تصميم: حتى لا يأخذه المصغر من التصميم المختار حوله */
const NONE = { '--bar': 'initial', '--barink': 'initial', '--pat': 'none', '--pats': 'auto', '--bpat': 'initial' }
const css = (v: Record<string, string>) => v as CSSProperties

/** مصغر للتطبيق بألوان تصميم واحد وخطه وخلفيته */
const Mini = ({ v }: { v: Record<string, string> }) => <span className="lkm" style={css({ ...NONE, ...v })} aria-hidden="true">
  <span className="lkm-bar"><b>المسار الصحيح</b><i /><i /><i /></span>
  <span className="lkm-in"><b className="lkm-h">الظواهر الكهربائية</b>
    <span className="lkm-row"><span className="lkm-u"><small>الوحدة 3</small>درس</span>
      <span className="lkm-g"><svg viewBox="0 0 96 54"><path d="M8 4v42h84" fill="none" stroke="var(--mut)" strokeWidth="1.4" /><path d="M8 46C22 16 40 11 90 10" fill="none" stroke="var(--s1)" strokeWidth="2.6" strokeLinecap="round" /><path d="M8 10C22 40 40 45 90 45" fill="none" stroke="var(--s2)" strokeWidth="2.6" strokeLinecap="round" /></svg></span></span>
    <span className="lkm-row"><span className="lkm-b">ابدأ</span><span className="lkm-s">مراجعة</span></span></span>
</span>
function Pick<T extends string | number>({ t, xs, v, on }: { t: string; xs: [T, ReactNode][]; v: T; on: (x: T) => void }) {
  return <div className="lkp"><h3>{t}</h3><div className="chips" role="radiogroup" aria-label={t}>{xs.map(([k, n]) => <button key={k} role="radio" aria-checked={v === k} className={v === k ? 'on' : ''} onClick={() => on(k)}>{n}</button>)}</div></div>
}
const keys = <T extends string>(o: Record<T, unknown>) => Object.keys(o) as T[]

export default function LookPage() {
  const s = useStore(), night = useNight(), o: Look = clean(s.look) ?? { id: DESIGNS[0].id }, d = design(o.id), m = modeOf(o, night), u = unit(3), hue = o.hue ?? Math.round(d[m].a[2])
  const c = (h: number) => hex([m === 'light' ? 0.5 : 0.8, m === 'light' ? 0.11 : 0.09, h])
  return <div className="lkpage"><header className="top"><h1>تصميم التطبيق</h1><p>اختر الشكل الذي يريحك. يتغير التطبيق كله في الحال، ويُحفظ اختيارك في هذا الجهاز.</p></header>
    <div className="seg wide" role="radiogroup" aria-label="نهاري أو ليلي">{([['', 'تلقائي'], ['light', 'نهاري'], ['dark', 'ليلي']] as const).map(([k, n]) => <button key={k} role="radio" aria-checked={(o.mode ?? '') === k} className={(o.mode ?? '') === k ? 'on' : ''} onClick={() => change({ mode: (k || undefined) as Mode | undefined })}>{n}</button>)}</div>
    <div className="lks" role="radiogroup" aria-label="التصاميم">{DESIGNS.map((x) => { const on = x.id === d.id, mx = modeOf({ id: x.id, mode: o.mode }, night); return <button key={x.id} role="radio" aria-checked={on} className={`lkc ${on ? 'on' : ''}`} onClick={() => wear(x.id)}>
      <Mini v={vars(on ? { ...o, size: 1 } : { id: x.id }, mx)} /><span className="lkc-t"><b>{x.name}</b>{on && <Icon n="check" s={18} />}<small>{x.sub}</small></span></button> })}</div>
    <h2 className="lkh">غيّر ما تريد في «{d.name}»</h2>
    <div className="lkgrid"><section className="lkset">
      <div className="lkp"><h3>اللون</h3><div className="lkhues" role="radiogroup" aria-label="اللون"><button role="radio" aria-checked={o.hue === undefined} className={`lkown ${o.hue === undefined ? 'on' : ''}`} onClick={() => change({ hue: undefined })}>لون التصميم</button>{HUES.map(([n, h]) => <button key={h} role="radio" aria-checked={o.hue === h} aria-label={n} title={n} className={o.hue === h ? 'on' : ''} style={{ background: c(h) }} onClick={() => change({ hue: h })}>{o.hue === h && <Icon n="check" s={18} />}</button>)}</div>
        <label className="lkhue"><span>أو درجة بين الألوان</span><input type="range" dir="ltr" min={0} max={359} value={hue} style={{ '--rail': `linear-gradient(to right,${Array.from({ length: 13 }, (_, i) => c(i * 30)).join(',')})`, '--at': c(hue) } as CSSProperties} onChange={(e) => change({ hue: +e.target.value })} aria-valuetext={`درجة ${hue}`} /></label></div>
      <Pick t="الخط" v={o.font ?? d.font} on={(font) => change({ font })} xs={keys(FONTS).map((k) => [k, <span key={k} style={{ fontFamily: `${FONTS[k].head},sans-serif` }}>{FONTS[k].name}</span>])} />
      <Pick t="حجم الكتابة" v={o.size ?? 1} on={(size) => change({ size })} xs={SIZES.map(([n, v]) => [v, n])} />
      <Pick t="ورقة الدرس" v={paperOf(o)} on={(paper) => change({ paper })} xs={keys(SHEETS).map((k) => [k, SHEETS[k]])} />
      <Pick t="الخلفية" v={o.pat ?? d.pat} on={(pat) => change({ pat })} xs={keys(PATS).map((k) => [k, PATS[k]])} />
      <Pick t="الزوايا" v={o.k ?? d.k} on={(k) => change({ k })} xs={[...(CORNERS.some(([, v]) => v === d.k) ? [] : [[d.k, 'كما في التصميم'] as [number, string]]), ...CORNERS.map(([n, v]): [number, string] => [v, n])]} />
    </section>
    <section className="lkview" aria-label="معاينة ورقة الدرس"><div className="a4c" style={css({ ...tint(u), '--m': '14px' })}><p className="lkstrip"><span>الوحدة 3: الظواهر الكهربائية</span><b dir="ltr">1/4</b></p><article className="prose sheet flow"><h2><i>1</i><span>شحن المكثفة</span></h2>
      <div className="sb"><p>عند غلق القاطعة يزداد <strong>التوتر بين طرفي المكثفة</strong> تدريجيا حتى يبلغ توتر المولد:</p><M t="u_C(t)=E\left(1-e^{-\frac{t}{\tau}}\right)" d />
        <svg className="lkgraph" viewBox="0 0 320 150" role="img" aria-label="بيان تغير التوتر بين طرفي المكثفة بدلالة الزمن"><g stroke="var(--axis)">{[1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${36 + i * 52} 18v108`} />)}{[1, 2, 3].map((i) => <path key={i} d={`M36 ${126 - i * 32}h270`} />)}</g><path d="M36 10v116h276" fill="none" stroke="var(--ink)" strokeWidth="1.4" /><path d="M36 126L88 30" stroke="var(--s4)" strokeWidth="1.6" strokeDasharray="5 4" /><path d="M36 30h270" stroke="var(--s3)" strokeWidth="1.6" strokeDasharray="5 4" /><path d={`M36 126${Array.from({ length: 54 }, (_, i) => `L${36 + (i + 1) * 5} ${(126 - 96 * (1 - Math.exp(-((i + 1) * 5) / 52))).toFixed(1)}`).join('')}`} fill="none" stroke="var(--s1)" strokeWidth="2.6" /><g fontSize="13" fontStyle="italic" fill="var(--ink)"><text x="22" y="34">E</text><text x="85" y="142">τ</text><text x="304" y="142">t</text></g></svg>
        <p>عند <M t="t=\tau" /> يبلغ التوتر <M t="63\,\%" /> من قيمته النهائية.</p></div></article></div>
      <div className="acts"><a className="btn" href="#lesson-rc">افتح درسا بهذا الشكل</a><a className="btn ghost" href="#home">الرئيسية</a></div></section></div>
    {s.look && <p className="lkreset"><button className="btn ghost" onClick={() => set({ look: undefined })}><Icon n="restart" s={18} /> أعد التصميم الأصلي</button></p>}
  </div>
}
