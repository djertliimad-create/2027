/** اختر أستاذك: ما ينشره أساتذة الفيزياء المعروفون في الجزائر، مرتبا حسب الوحدة والنوع. روابط إلى صفحاتهم فقط */
import { useState } from 'react'
import { UNITS, unit } from '../content/units'
import { plural } from '../lib/coach'
import { DO, LENS, LINK, PROFS, READ, SORTS, channel, count, crowd, listUrl, listsFor, prof, rank, unitsOf, type Do, type Len, type List, type Prof, type Sort, type Want } from '../lib/profs'
import { set, useStore } from '../lib/store'
import { VIDEOS, VKINDS } from '../lib/videos'
import { Icon } from '../ui/bits'
import { Group } from './Videos'

const vids = (k: number) => (k > 10 ? `${k} فيديو` : plural(k, 'فيديو', 'فيديوهان', 'فيديوهات')), out = { target: '_blank', rel: 'noopener noreferrer' } as const
const THIS = READ.slice(0, 4), fresh = (p: Prof) => p.last.startsWith(THIS)
/** ما اختاره التلميذ يبقى إذا فتح أستاذا ثم رجع */
let kept: { w: Want; by: Sort; map: boolean } = { w: {}, by: 'fans', map: false }

export default function ProfsPage({ at }: { at?: string }) {
  const p = prof(at)
  return p ? <One key={p.id} p={p} /> : <All key={at} u={+(/^u([1-7])$/.exec(at ?? '')?.[1] ?? 0)} />
}
const toggle = (id: string) => set((s) => ({ profs: s.profs?.includes(id) ? s.profs.filter((x) => x !== id) : [id, ...(s.profs ?? [])].slice(0, 12) }))
function Star({ p, big }: { p: Prof; big?: boolean }) {
  const on = !!useStore().profs?.includes(p.id)
  return <button className={`${big ? 'btn ghost' : 'pstar'}${on ? ' on' : ''}`} aria-pressed={on} aria-label={big ? undefined : `${p.name}: من أساتذتي`} title={big ? undefined : on ? 'من أساتذتي' : 'أضفه إلى أساتذتي'} onClick={() => toggle(p.id)}><Icon n="star" s={big ? 18 : 22} />{big && (on ? ' من أساتذتي' : ' أضفه إلى أساتذتي')}</button>
}
const Facts = ({ p }: { p: Prof }) => <p className="pfacts"><span><b>{crowd(p.fans)}</b> مشترك</span><span><b>{p.vids}</b> فيديو في القناة</span><span>المدة المعتادة <b>{p.len} د</b></span><span className={fresh(p) ? '' : 'old'}>{fresh(p) ? 'نشط هذه السنة' : <>آخر جديد في {p.last.slice(0, 4)}</>}</span></p>
const Rows = ({ ls }: { ls: List[] }) => <ul className="plists">{ls.map((l) => <li key={l.id}><a href={listUrl(l)} {...out}><span>{l.t}</span><i>{DO[l.k]}</i>{l.now && <em>باك 2027</em>}<small>{vids(l.n)}</small></a></li>)}</ul>
function Card({ p, ls, k, w }: { p: Prof; ls: List[]; k: number; w: Want }) {
  const any = w.u || w.k || w.now, us = unitsOf(p)
  return <li className="pcard pane"><header><i className="pnum" aria-hidden="true">{k}</i><h3><a href={`#profs/${p.id}`}>{p.name}</a></h3><Star p={p} /></header>
    <p>{p.note}</p><Facts p={p} />
    {any ? <><Rows ls={ls.slice(0, 4)} />{ls.length > 4 && <a className="lnk" href={`#profs/${p.id}`}>و{plural(ls.length - 4, 'قائمة أخرى', 'قائمتان أخريان', 'قوائم أخرى')}</a>}</> : <p className="punits">{us.length ? us.map((u) => <a key={u} href={`#unit-${u}/videos`} className="utag" style={{ background: unit(u).color }} title={unit(u).short} aria-label={`الوحدة ${u}: ${unit(u).short}`}>{u}</a>) : <span className="muted">دروس غير موزعة على الوحدات</span>}<span>{plural(p.lists.length, 'قائمة', 'قائمتان', 'قوائم')} تخص السنة الثالثة</span></p>}
    <footer><a className="btn sm" href={`#profs/${p.id}`}>كل ما ينشره</a><a className="btn ghost sm" href={channel(p)} {...out}><Icon n="play" s={16} /> القناة</a></footer></li>
}
function All({ u }: { u: number }) {
  const s = useStore(), us = UNITS.filter((x) => x.streams.includes(s.stream)), [f, setF] = useState(() => (u ? { w: { u }, by: 'many' as Sort, map: false } : kept)), { w, by, map } = f, [more, setMore] = useState(false)
  const put = (x: Partial<typeof f>) => { kept = { ...f, ...x }; setF(kept); setMore(false) }, want = (x: Want) => put({ w: { ...w, ...x } })
  const xs = rank(w, by), mine = PROFS.filter((p) => s.profs?.includes(p.id)), show = more || xs.length < 16 ? xs : xs.slice(0, 12), kinds = (Object.keys(DO) as Do[]).filter((k) => k !== 'm')
  return <><header className="top"><h1>اختر أستاذك</h1><p>{PROFS.length} قناة لأساتذة الفيزياء في الجزائر، وما تنشره كل قناة للسنة الثالثة. اختر وحدتك وما تبحث عنه، ثم افتح الدرس على يوتيوب.</p></header>
    <div className="wrap profs">
      {mine.length > 0 && <nav className="pstrip" aria-label="أساتذتي"><b>أساتذتي</b>{mine.map((p) => <a key={p.id} href={`#profs/${p.id}`}><Icon n="star" s={15} />{p.name}</a>)}</nav>}
      <section className="pane pwant" aria-label="ماذا تريد؟">
        <h2>ماذا تدرس الآن؟</h2><div className="chips" role="group" aria-label="الوحدة">{[{ n: 0, short: 'كل البرنامج' }, ...us].map((x) => <button key={x.n} aria-pressed={(w.u ?? 0) === x.n} className={(w.u ?? 0) === x.n ? 'on' : ''} onClick={() => want({ u: x.n || undefined })}>{x.short}</button>)}</div>
        <h2>ما الذي تحتاجه؟</h2><div className="chips" role="group" aria-label="النوع">{(['', ...kinds] as const).map((k) => <button key={k} aria-pressed={(w.k ?? '') === k} className={(w.k ?? '') === k ? 'on' : ''} onClick={() => want({ k })}>{k ? DO[k] : 'أي نوع'}</button>)}</div>
        <div className="pmore"><label>مدة الفيديو<select value={w.len ?? ''} onChange={(e) => want({ len: e.target.value as Len })}><option value="">أي مدة</option>{Object.entries(LENS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
          <label>الترتيب حسب<select value={by} onChange={(e) => put({ by: e.target.value as Sort })}>{Object.entries(SORTS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
          <label>اسم الأستاذ<input type="search" value={w.q ?? ''} onChange={(e) => want({ q: e.target.value })} placeholder="ابحث بالاسم" /></label>
          <label className="pnow"><input type="checkbox" checked={!!w.now} onChange={(e) => want({ now: e.target.checked })} /> ما أُعد لباك 2027 فقط</label></div>
      </section>
      <div className="profhead"><h2 aria-live="polite">{xs.length ? plural(xs.length, 'أستاذ', 'أستاذان', 'أساتذة') : 'لا أحد بهذه الشروط'}</h2><div className="seg" role="group" aria-label="العرض">{([[false, 'القائمة'], [true, 'جدول المقارنة']] as const).map(([v, l]) => <button key={l} aria-pressed={map === v} className={map === v ? 'on' : ''} onClick={() => put({ map: v })}>{l}</button>)}</div></div>
      {!xs.length ? <p>وسّع اختيارك: خذ «أي نوع» أو «أي مدة»، أو ألغ شرط باك 2027. <button className="lnk" onClick={() => put({ w: {} })}>امسح كل الشروط</button></p> : map ? <Compare xs={xs} us={us.map((x) => x.n)} w={w} /> : <><ol className="pgrid">{show.map(({ p, ls }, i) => <Card key={p.id} p={p} ls={ls} k={i + 1} w={w} />)}</ol>{show.length < xs.length && <button className="btn ghost vmore" onClick={() => setMore(true)}>اعرض البقية <small>{xs.length - show.length}</small></button>}</>}
      <section className="aside"><h2>كيف تختار؟</h2><ul><li>شاهد من كل أستاذ فيديو واحدا عن الدرس نفسه، ثم اختر من فهمت منه أسرع.</li><li>خذ أستاذا واحدا للدرس. التنقل بين ثلاثة في الوحدة نفسها يضيع الوقت، وترقيم الوحدات يختلف بينهم.</li><li>عدد المشتركين لا يعني أن الشرح يناسبك. قناة صغيرة نشطة هذه السنة قد تتابع معك أحسن.</li><li>بعد كل فيديو حل تمرينا وحدك: المشاهدة وحدها لا تكفي.</li></ul></section>
      <p className="credit">الترتيب بالأعداد المعلنة على يوتيوب فقط، وليس حكما على جودة أستاذ. قُرئت القنوات وقوائمها يوم <bdi dir="ltr">{READ.split('-').reverse().join('/')}</bdi> والأعداد تتغير. لا علاقة للتطبيق بهؤلاء الأساتذة، والروابط تفتح صفحاتهم.</p></div></>
}
/** كم فيديو لكل وحدة عند كل أستاذ */
function Compare({ xs, us, w }: { xs: { p: Prof }[]; us: number[]; w: Want }) {
  const cell = (p: Prof, u: number) => count(listsFor(p, { ...w, u }).map((l) => ({ ...l, n: Math.round(l.n / (l.units.length || 1)) }))), max = Math.max(1, ...xs.flatMap(({ p }) => us.map((u) => cell(p, u))))
  return <><p className="muted">عدد الفيديوهات في كل وحدة حسب اختيارك. الخانة الأغمق فيها فيديوهات أكثر.</p><div className="scroll"><table className="pmap"><thead><tr><th scope="col">الأستاذ</th>{us.map((u) => <th key={u} scope="col" title={unit(u).short}><i className="utag" style={{ background: unit(u).color }}>{u}</i></th>)}<th scope="col">المدة</th><th scope="col">مشترك</th><th scope="col">آخر جديد</th></tr></thead>
    <tbody>{xs.map(({ p }) => <tr key={p.id}><th scope="row"><a href={`#profs/${p.id}`}>{p.name}</a></th>{us.map((u) => { const c = cell(p, u); return <td key={u} style={c ? { background: `color-mix(in srgb, var(--s1) ${Math.round(10 + 34 * Math.min(1, c / Math.min(max, 60)))}%, transparent)` } : undefined}>{c || ''}</td> })}<td>{p.len} د</td><td>{crowd(p.fans)}</td><td>{fresh(p) ? THIS : p.last.slice(0, 4)}</td></tr>)}</tbody></table></div>
    <p className="muted">{us.map((u) => <span key={u} className="pkey"><i className="utag" style={{ background: unit(u).color }}>{u}</i> {unit(u).short}</span>)}</p></>
}
function One({ p }: { p: Prof }) {
  const by = (u: number) => p.lists.filter((l) => l.units[0] === u), all = p.lists.filter((l) => !l.units.length), own = p.by ? VIDEOS.filter((v) => v.by === p.by) : []
  return <><header className="top"><a href="#profs">اختر أستاذك</a><h1>{p.name}</h1><p>{p.note}</p>
    <div className="acts"><a className="btn" href={channel(p)} {...out}><Icon n="play" s={18} /> القناة على يوتيوب</a>{p.links.map((l) => <a key={l.k + l.at} className="btn ghost" href={LINK[l.k][1] + l.at} {...out}><Icon n="globe" s={18} /> {LINK[l.k][0]}{l.fans && <small>{crowd(l.fans)}</small>}</a>)}<Star p={p} big /></div></header>
    <div className="wrap profs"><section className="pane"><Facts p={p} />{p.since && <p className="muted">القناة موجودة منذ {p.since}.</p>}</section>
      {[...UNITS.map((x) => [x.n, x.title, by(x.n)] as const), [0, 'البرنامج كله', all] as const].filter((x) => x[2].length).map(([u, t, ls]) => <section key={u} className="pgroup"><h2>{u > 0 && <i className="utag" style={{ background: unit(u).color }}>{u}</i>}{t} <small>{vids(count(ls))}</small></h2><Rows ls={ls} /></section>)}
      {own.length > 0 && <section><h2>فيديوهاته المرتبة في التطبيق</h2><p className="muted">{vids(own.length)} مرتبة حسب نوعها. ما فتحته يُعلَّم.</p>{VKINDS.filter((k) => own.some((v) => v.kind === k)).map((k) => <Group key={k} k={k} vs={own.filter((v) => v.kind === k)} />)}</section>}
      <p className="credit">الأعداد كما كانت على يوتيوب يوم <bdi dir="ltr">{READ.split('-').reverse().join('/')}</bdi>، وتتغير.{p.links.some((l) => l.fans) && ' أعداد المتابعين في الشبكات الأخرى تقريبية.'} لا علاقة للتطبيق بهذا الأستاذ، والروابط تفتح صفحاته.</p></div></>
}
