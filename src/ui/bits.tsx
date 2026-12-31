import { bidi } from '../lib/bidi'
import { Fragment, type MouseEvent, type ReactNode } from 'react'
import type { Block } from '../lib/blocks'
import { symParts } from '../lib/sym'
import { pieces, tex } from '../lib/tex'
import { Figures } from './Figure'

const PATHS: Record<string, ReactNode> = {
  lock: <><rect x="5" y="11" width="14" height="9.5" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3M12 15v2" /></>, gift: <><path d="M4.5 12v8.5h15V12M3 8h18v4H3zM12 8v12.5" /><path d="M12 8C9 8 7 6.8 7 5.2S9 2.8 10 4.2 12 8 12 8s1-2.4 2-3.8 3-.6 3 1S15 8 12 8" /></>, card: <><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="M3 10h18M7 15h4" /></>,
  home: <path d="M4 10.5 12 4l8 6.5V20h-5.5v-5h-5v5H4z" />, book: <path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11" />,
  lab: <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9" />, pen: <path d="m4 20 1-4.5L16.5 4 20 7.5 8.5 19zM14 6.5 17.5 10" />,
  cards: <><rect x="4" y="7" width="12" height="13" rx="2" /><path d="M8 7V5.5A1.5 1.5 0 0 1 9.5 4H18a2 2 0 0 1 2 2v9.5a1.5 1.5 0 0 1-1.5 1.5H16" /></>,
  play: <path d="M7 4.5v15l12-7.5z" fill="currentColor" />, pause: <path d="M8 5v14M16 5v14" strokeWidth="3.4" />, restart: <path d="M5 12a7 7 0 1 0 2.2-5.1M5 4v4h4" />,
  eye: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.8" /></>, eyeoff: <path d="M3 10c2 3 5 5 9 5s7-2 9-5M6 14l-1.5 2.5M12 15v3M18 14l1.5 2.5" />,
  plus: <path d="M12 5v14M5 12h14" />, minus: <path d="M5 12h14" />, cube: <path d="m12 4 7 4v8l-7 4-7-4V8z" />, check: <path d="m5 12.5 4.5 4.5L19 7.5" />, search: <><circle cx="11" cy="11" r="6" /><path d="m15.5 15.5 5 5" /></>,
  text: <path d="M5 6V4.5h14V6M12 4.5v15M9 19.5h6" />, formula: <path d="M17 5H7l6 7-6 7h10" />, bulb: <path d="M9 18h6M10 21h4M8 14.5a6 6 0 1 1 8 0c-.7.7-1 1.3-1 2.5H9c0-1.2-.3-1.8-1-2.5z" />, warn: <path d="M12 4 3 19.5h18zM12 10v4.5M12 17v.2" />, list: <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.1M4.5 12h.1M4.5 18h.1" />,
  user: <><circle cx="12" cy="8.5" r="4" /><path d="M4.5 20c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5" /></>, users: <><circle cx="9" cy="8.5" r="3.5" /><path d="M2.5 19c.8-3.4 3.4-5 6.5-5s5.700 1.600 6.500 5M15.500 5.300a3.500 3.500 0 0 1 0 6.400M17.500 14.300c2.200.6 3.500 2.200 4 4.700" /></>, coach: <><path d="M12 4 2.500 8.500 12 13l9.500-4.500z" /><path d="M6.500 10.500V16c1.600 1.500 3.500 2.200 5.500 2.200s3.900-.7 5.500-2.200v-5.500M21.500 8.500V14" /></>, send: <path d="M20 12H5M11 5.500 4.500 12l6.500 6.500" />, camera: <><path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z" /><circle cx="12" cy="13" r="3.300" /></>, key: <><circle cx="8" cy="15" r="4" /><path d="m11 12 8.500-8.500M16 7l3 3" /></>, copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5.500A1.500 1.500 0 0 0 14.500 4H5.500A1.500 1.500 0 0 0 4 5.500v9A1.500 1.500 0 0 0 5.500 16H8" /></>, trash: <path d="M5 7h14M9.500 7V4.500h5V7M7 7l1 13h8l1-13" />, stop: <rect x="7" y="7" width="10" height="10" rx="1.500" fill="currentColor" />,
  star: <path d="m12 3.800 2.500 5.300 5.800.700-4.300 4 1.100 5.700-5.100-2.800-5.100 2.800 1.100-5.700-4.300-4 5.800-.700z" />,
  globe: <><circle cx="12" cy="12" r="8.5" /><path d="M3.500 12h17M12 3.500c5 5.500 5 11.500 0 17c-5-5.500-5-11.500 0-17z" /></>, calc: <><rect x="5" y="3.500" width="14" height="17" rx="2" /><path d="M8.500 7.500h7M8.500 12h.1M12 12h.1M15.500 12h.1M8.500 16h.1M12 16h.1M15.500 16h.1" /></>, info: <><circle cx="12" cy="12" r="8.500" /><path d="M12 11v5.500M12 7.500v.2" /></>,
  sound: <path d="M4 9.5v5h3.500L12 18.500v-13L7.500 9.500zM15 9.300a4 4 0 0 1 0 5.400M17.500 6.800a7.500 7.500 0 0 1 0 10.400" />, mute: <path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.800l4.500 4.500M20.500 9.800 16 14.300" />,
  palette: <><path d="M12 3.500a8.500 8.500 0 1 0 0 17c1.500 0 2.200-1 1.900-2.200-.4-1.700.6-2.800 2.300-2.800h1.600c1.700 0 2.700-1.300 2.700-3.200 0-4.900-3.800-8.800-8.500-8.800z" /><path d="M7.500 12.500h.1M9.500 8.300h.1M14 7.800h.1M17 10.800h.1" strokeWidth="2.600" /></>,
  again: <path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.500 3.500v4.500H15" />, up: <path d="M12 19V5.5M6 11l6-6 6 6" />, close: <path d="m6 6 12 12M18 6 6 18" />, clock: <><circle cx="12" cy="12" r="8" /><path d="M12 7.5V12l3 2" /></>, next: <path d="M14.5 5.5 8 12l6.5 6.5" />, prev: <path d="M9.5 5.5 16 12l-6.5 6.5" />, chart: <path d="M4 4v16h16M7.5 15l4-5 3 3 5-7" />, sliders: <path d="M4 8h9M17 8h3M4 16h3M11 16h9M15 6v4M9 14v4" />,
}
export const Icon = ({ n, s = 20 }: { n: string; s?: number }) => <svg className="ic" width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{PATHS[n]}</svg>
export const Sym = ({ s }: { s: string }) => <bdi className="sym" dir="ltr">{symParts(s).map((x, i) => (x.sub ? <sub key={i}>{x.t}</sub> : <Fragment key={i}>{x.t}</Fragment>))}</bdi>
/** نص عادي فيه رموز ذات أدلة سفلية */
export const Txt = ({ s }: { s: string }) => <>{symParts(bidi(s)).map((x, i) => (x.sub ? <sub key={i}>{x.t}</sub> : <Fragment key={i}>{x.t}</Fragment>))}</>
export const M = ({ t, d }: { t: string; d?: boolean }) => (d ? <div className="math" dir="ltr">{pieces(t).map((x, i) => <span key={i} className={/^\\(R|i|L)/.test(x) && i ? 'ar' : undefined} dangerouslySetInnerHTML={{ __html: tex(x, true) }} />)}</div> : <span className="mi" dir="ltr" dangerouslySetInnerHTML={{ __html: tex(t) }} />)
/** القوس قبل صيغة وعلامة الترقيم بعدها يبقيان معها في نفس السطر */
const POINT = /^(?=[(«]|.*[^$]$)([(«]?)(\$[^$]+\$)([.،؛:؟!»)]*)$/
export const Rich = ({ s }: { s: string }) => <>{s.split(/([(«]?\$[^$]+\$(?:[.،؛:؟!»)]+(?=\s|$))?|\*\*[^*]+\*\*|^\{(?:#[0-9a-f]{6})?\})/).map((x, i) => (POINT.test(x) ? <span key={i} className="nb">{x.replace(POINT, '$1')}<M t={x.replace(POINT, '$2').slice(1, -1)} />{x.replace(POINT, '$3')}</span> : /^\{.*\}$/.test(x) ? <i key={i} className="sw" style={{ background: x.slice(1, -1) || 'transparent' }} /> : x.startsWith('$') ? <M key={i} t={x.slice(1, -1)} /> : x.startsWith('**') ? <strong key={i}><Rich s={x.slice(2, -2)} /></strong> : <Fragment key={i}>{bidi(x, true)}</Fragment>))}</>
export const slug = (i: number) => `h-${i}`
export function Blocks({ bs, anchors }: { bs: Block[]; anchors?: boolean }) {
  return <>{bs.map((b, i) => {
    switch (b.t) {
      case 'h': return <h2 key={i} id={anchors ? slug(i) : undefined}><Rich s={b.s} /></h2>
      case 'p': return <p key={i}><Rich s={b.s} /></p>
      case 'math': return b.note ? <div key={i} className="step"><M t={b.s} d /><small><Rich s={b.note} /></small></div> : <M key={i} t={b.s} d />
      case 'ul': return <ul key={i}>{b.items.map((x, j) => <li key={j}><Rich s={x} /></li>)}</ul>
      case 'ol': return <ol key={i} start={b.from}>{b.items.map((x, j) => <li key={j}><Rich s={x} /></li>)}</ol>
      case 'tip': return <aside key={i} className="note tip"><Icon n="bulb" /><p><Rich s={b.s} /></p></aside>
      case 'warn': return <aside key={i} className="note warn"><Icon n="warn" /><p><b>خطأ شائع: </b><Rich s={b.s} /></p></aside>
      case 'table': return <div key={i} className="scroll"><table><thead><tr>{b.head.map((c, j) => <th key={j}><Rich s={c} /></th>)}</tr></thead><tbody>{b.rows.map((r, j) => <tr key={j}>{r.map((c, l) => <td key={l}><Rich s={c} /></td>)}</tr>)}</tbody></table></div>
      case 'demo': return <details key={i} className="demo" open><summary><Icon n="formula" s={18} /><span><Rich s={b.s} /></span></summary><div><Blocks bs={b.blocks} /></div></details>
      case 'figs': return <Figures key={i} xs={b.figs} />
      case 'legend': return <dl key={i} className="syms">{b.syms.map(([a, n, u], j) => <div key={j}><dt><Rich s={a} /></dt><dd><Rich s={n} /></dd>{u && <dd className="u"><Rich s={u} /></dd>}</div>)}</dl>
      case 'laws': return <div key={i} className={`laws n${Math.min(b.laws.length, 2)}`}>{b.laws.map((l, j) => <section key={j} className="law"><h3><Rich s={l.s} /></h3><Blocks bs={l.blocks} /></section>)}</div>
      case 'app': return <App key={i} b={b} />
    }
  })}</>
}
/** تطبيق قصير وحله المطوي. lock: زر القفل مكان الحل */
export const App = ({ b, open, lock }: { b: Block & { t: 'app' }; open?: boolean; lock?: ReactNode }) => <section className="app"><h3><Icon n="pen" s={18} /><span><Rich s={b.s} /></span></h3><Blocks bs={b.blocks} />{lock ?? <details open={open}><summary className="btn ghost sm"><span className="shut">أظهر الحل</span><span className="open">أخف الحل</span></summary><div className="sol"><Blocks bs={b.sol} /></div></details>}</section>
/** إطار محدد على طريقة محررات التصميم: مقابض وتسمية وقياس */
export function Frame({ name, pill, on, children, className = '', style }: { name?: ReactNode; pill?: ReactNode; on?: boolean; children: ReactNode; className?: string; style?: React.CSSProperties }) {
  return <div className={`frame ${on ? 'on' : ''} ${className}`} style={style}>{name && <span className="fname">{name}</span>}<div className="fbody">{children}</div>{pill && <span className="fpill">{pill}</span>}</div>
}
export const Extra = () => <span className="xtag" title="درس إضافي لا يوجد في الملخص المرجعي، ولا يُحسب في التقدم">خارج الملخص</span>
export const Meter = ({ v, n }: { v: number; n: number }) => <span className="meter" role="img" aria-label={`${v} من ${n}`}>{Array.from({ length: n }, (_, i) => <i key={i} className={i < v ? 'f' : ''} />)}</span>
export const UNIT_ART: Record<number, ReactNode> = {
  1: <><path d="M95 14h50v44l46 86a12 12 0 0 1-10 18H59a12 12 0 0 1-10-18l46-86z" fill="#fff" /><path d="M75 98h90l25 47a12 12 0 0 1-10 17H60a12 12 0 0 1-10-17z" fill="#2c3d40" /><rect x="86" y="6" width="68" height="14" rx="7" fill="#2c3d40" /><circle cx="98" cy="128" r="9" fill="#e58d74" /><circle cx="136" cy="118" r="6" fill="#fff" /><circle cx="150" cy="140" r="11" fill="#e8b93f" /><circle cx="118" cy="146" r="5" fill="#fff" /><circle cx="122" cy="78" r="6" fill="#2c3d40" /><circle cx="112" cy="54" r="4" fill="#2c3d40" /></>,
  2: <><circle cx="110" cy="96" r="44" fill="#2c3d40" /><path d="M76 84c20 6 30-10 46-4s14 20 30 18a44 44 0 0 1-6 24c-24 4-60-6-78-18a44 44 0 0 1 8-20z" fill="#62bd97" /><ellipse cx="120" cy="92" rx="106" ry="42" fill="none" stroke="#fff" strokeWidth="6" transform="rotate(-16 120 92)" /><path d="M66 96a44 44 0 0 1 88 0" fill="#2c3d40" opacity="0" /><g transform="translate(202 44) rotate(-20)"><rect x="-9" y="-11" width="18" height="22" rx="3" fill="#2c3d40" /><rect x="-32" y="-7" width="19" height="14" fill="#c94b35" /><rect x="13" y="-7" width="19" height="14" fill="#c94b35" /></g></>,
  3: <><path d="M20 90h78M142 90h78M20 90V20h200v70" fill="none" stroke="#2c3d40" strokeWidth="7" /><rect x="92" y="34" width="16" height="112" rx="4" fill="#2c3d40" /><rect x="132" y="34" width="16" height="112" rx="4" fill="#fff" />{[52, 78, 104, 130].map((y) => <g key={y}><circle cx="76" cy={y} r="8" fill="#c94b35" /><circle cx="164" cy={y} r="8" fill="#2f6dbd" /><path d={`M112 ${y}h12`} stroke="#2c3d40" strokeWidth="4" strokeLinecap="round" /></g>)}</>,
  4: <><rect x="20" y="10" width="200" height="150" rx="8" fill="#fff" /><path d="M34 138c60-6 74-10 82-52s22-50 90-54" fill="none" stroke="#2c3d40" strokeWidth="8" strokeLinecap="round" /><path d="M120 24v122" stroke="#2c3d40" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" /><circle cx="120" cy="76" r="13" fill="#c94b35" /><path d="M58 40c12 16 18 25 18 34a18 18 0 0 1-36 0c0-9 6-18 18-34z" fill="#2c3d40" /></>,
  5: <><g>{[[96, 74, 1], [130, 66, 0], [152, 92, 1], [136, 122, 0], [100, 126, 1], [78, 102, 0], [116, 96, 1]].map(([x, y, c], i) => <circle key={i} cx={x} cy={y} r="24" fill={c ? '#2c3d40' : '#fff'} />)}</g><path d="M158 62 214 22" stroke="#2c3d40" strokeWidth="4" strokeDasharray="2 10" strokeLinecap="round" /><circle cx="214" cy="22" r="10" fill="#c94b35" /><circle cx="228" cy="32" r="10" fill="#fff" /><circle cx="226" cy="14" r="10" fill="#fff" /></>,
  6: <><path d="M66 100V46a24 24 0 0 1 24-24h60a24 24 0 0 1 24 24v54" fill="none" stroke="#2c3d40" strokeWidth="16" /><path d="M20 64h84v78a16 16 0 0 1-16 16H36a16 16 0 0 1-16-16z" fill="#fff" /><path d="M136 64h84v78a16 16 0 0 1-16 16h-52a16 16 0 0 1-16-16z" fill="#fff" /><path d="M20 98h84v44a16 16 0 0 1-16 16H36a16 16 0 0 1-16-16z" fill="#cfdbdc" /><path d="M136 98h84v44a16 16 0 0 1-16 16h-52a16 16 0 0 1-16-16z" fill="#2f6dbd" /><rect x="34" y="42" width="16" height="92" rx="3" fill="#6d8086" /><rect x="190" y="42" width="16" height="92" rx="3" fill="#c0734a" /></>,
  7: <><path d="M14 20v140" stroke="#2c3d40" strokeWidth="9" strokeLinecap="round" /><path d="M14 118h14l8-22 14 44 14-44 14 44 14-44 14 44 8-22h16" fill="none" stroke="#2c3d40" strokeWidth="6" strokeLinejoin="round" /><rect x="130" y="88" width="62" height="62" rx="9" fill="#c94b35" /><path d="M30 46c18-36 36-36 54 0s36 36 54 0 36-36 54 0 24 32 34 24" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" /></>,
}
export const Art = ({ n }: { n: number }) => <svg className="art" viewBox="0 0 240 166" aria-hidden="true">{UNIT_ART[n]}</svg>

const framed = (() => { try { return self !== top } catch { return true } })()
/** نموذج يعمل أيضا داخل إطار معزول يمنع إرسال النماذج: هناك نلتقط نقرة زر الإرسال، ومفتاح Enter يمر بها */
export function Form({ className, send, children }: { className?: string; send(): unknown; children: ReactNode }) {
  const click = (e: MouseEvent<HTMLFormElement>) => { const b = (e.target as Element).closest('button'); if (b?.type !== 'submit') return; e.preventDefault(); if (e.currentTarget.reportValidity()) send() }
  return <form className={className} onClick={framed ? click : undefined} onSubmit={(e) => { e.preventDefault(); send() }}>{children}</form>
}
