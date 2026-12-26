import { useRef, useState } from 'react'
import { UNITS } from '../content/units'
import { drop, keep, toEx, type Mine } from '../lib/mine'
import { newPaper } from '../lib/paper'
import { go } from '../lib/route'
import { room, set, useStore } from '../lib/store'
import { Blocks, Icon, Rich } from '../ui/bits'

/** أزرار الرموز: ما يُكتب، وكم حرفا يرجع المؤشر ليكمل الأستاذ */
const KEYS: [string, string, string, number][] = [['a/b', 'كسر', '\\frac{}{}', 3], ['x²', 'أس', '^{}', 1], ['x₁', 'دليل', '_{}', 1], ['√', 'جذر', '\\sqrt{}', 1], ['→', 'شعاع', '\\vec{}', 1], ['×10ⁿ', 'قوة العشرة', '\\times10^{}', 1], ['m/s', 'وحدة', '\\,\\mathrm{}', 1], ['Δ', 'دلتا', '\\Delta ', 0], ['λ', 'لامدا', '\\lambda ', 0], ['α', 'ألفا', '\\alpha ', 0], ['π', 'بي', '\\pi ', 0], ['⟶', 'سهم التفاعل', '\\longrightarrow ', 0]]
/** يكتب في الخانة النشطة، ويضيف علامتي $ إذا كان المؤشر خارج صيغة */
function insert(t: string, back: number) {
  const el = document.activeElement
  if (!(el instanceof HTMLTextAreaElement)) return false
  let a = el.selectionStart, b = el.selectionEnd
  // كتب الأستاذ البسط ثم ضغط الكسر مرة ثانية: ننتقل إلى المقام
  if (t.includes('{}{}') && a === b && el.value.startsWith('}{}', a) && el.value[a - 1] !== '{') { el.setSelectionRange(a + 2, a + 2); return true }
  const odd = (n: number) => (el.value.slice(0, n).match(/\$/g)?.length ?? 0) % 2 === 1
  // بعد صيغة مباشرة: نكمل فيها بدل فتح صيغة ملتصقة بها
  if (a === b && !odd(a) && el.value[a - 1] === '$' && el.value[a - 2] !== '$') { a--; b-- }
  const inside = odd(a), sel = el.value.slice(a, b)
  const body = sel && t.includes('{}') ? t.replace('{}', `{${sel}}`) : t, s = inside ? body : `$${body}$`
  el.setRangeText(s, a, b, 'end')
  const at = a + s.length - (inside ? 0 : 1) - (sel ? (t.includes('{}{}') ? 1 : 0) : back)
  el.setSelectionRange(at, at)
  el.dispatchEvent(new Event('input', { bubbles: true }))
  return true
}
/** صورة الأستاذ: تُصغّر حتى تبقى الورقة خفيفة على ذاكرة الجهاز */
async function shrink(f: File): Promise<string> {
  const bmp = await createImageBitmap(f), k = Math.min(1, 1000 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas')
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k)
  const g = c.getContext('2d')!
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height)
  for (const v of [0.85, 0.7, 0.5]) { const u = c.toDataURL('image/webp', v); if (u.length < 220_000) return u }
  throw new Error('big')
}
/** التمرين الذي نرجع إليه في الورقة بعد الكتابة */
export const back = { to: '' }
export function MakerEdit() {
  const s = useStore(), ed = s.edit, [msg, setMsg] = useState(''), [hint, setHint] = useState(false), file = useRef<HTMLInputElement>(null)
  if (!ed) return <div className="narrow"><header className="top"><h1>تمرين من عندك</h1><p>افتح ورقة في <a href="#maker">صفحة الفروض</a>، ثم اختر «أضف تمرينا» أو «عدّل نسخة».</p></header></div>
  const { m, at } = ed, put = (x: Partial<Mine>) => set({ edit: { ...ed, m: { ...m, ...x } } }), row = (i: number, x: Partial<Mine['qs'][number]>) => put({ qs: m.qs.map((y, j) => (j === i ? { ...y, ...x } : y)) })
  const e = toEx(m), ready = e.steps.length > 0, old = s.mine?.some((x) => x.id === m.id), out = () => { if (at) back.to = `pe-${at[0]}-${at[1] < 0 ? (s.sheet?.subj[at[0]]?.length ?? 0) : at[1]}`; set({ edit: undefined }); go('maker') }
  const done = () => {
    keep(m)
    set((o) => {
      if (!at) return {}
      const p = o.sheet ?? newPaper(o.stream), [k, i] = at, subj = p.subj.length ? p.subj : [[]], id = { id: m.id }
      // تعديل النص يغير الأسئلة: النقاط والمستويات القديمة لا تصلح
      const n = { ...p, ok: [], subj: subj.map((xs, j) => (j !== k ? xs : i < 0 ? [...xs, id] : xs.map((x, l) => (l === i ? id : x)))) }
      return { sheet: n, papers: o.papers?.map((x) => (x.id === n.id ? n : x)) }
    })
    out()
  }
  const pic = async (f?: File) => {
    if (!f) return
    try {
      const u = await shrink(f)
      if (room() < u.length + 200_000) return setMsg('ذاكرة هذا الجهاز امتلأت تقريبا. احذف ورقة أو تمرينا قديما ثم أعد المحاولة.')
      put({ img: u }); setMsg('')
    } catch (x) { setMsg((x as Error).message === 'big' ? 'الصورة كثيرة التفاصيل. قص الجزء المهم منها ثم أعد المحاولة.' : 'لم نستطع قراءة هذه الصورة. جرب ملف PNG أو JPG.') }
  }
  return <div className="maker medit"><header className="top"><p className="crumbs"><a href="#maker">ورقتي</a></p><h1>{old ? 'عدّل تمرينك' : m.title ? 'نسخة قابلة للتعديل' : 'تمرين من عندك'}</h1><p>اكتب كما تكتب في رسالة. الصيغ بين علامتي <bdi dir="ltr">$</bdi>، وأزرار الرموز تضعهما وحدها.</p></header>
    <div className="bgrid"><div className="bform build">
      <div className="symb" role="toolbar" aria-label="رموز">{KEYS.map(([l, n, t, b]) => <button key={n} title={n} aria-label={n} onPointerDown={(x) => x.preventDefault()} onMouseDown={(x) => x.preventDefault()} onClick={() => setHint(!insert(t, b))}><bdi dir="ltr">{l}</bdi></button>)}</div>
      {hint && <p className="muted" role="status">انقر أولا داخل خانة النص، ثم على الرمز.</p>}
      <section className="pane form">
        <div className="pair"><label className="fld"><span>العنوان <small>(لك وحدك)</small></span><input value={m.title} maxLength={80} onChange={(x) => put({ title: x.target.value })} placeholder="سقوط كرية في الزيت" /></label><label className="fld"><span>الوحدة</span><select value={m.unit} onChange={(x) => put({ unit: +x.target.value })}>{UNITS.map((u) => <option key={u.n} value={u.n}>{u.short}</option>)}</select></label></div>
        <label className="fld"><span>نص التمرين والمعطيات</span><textarea rows={7} value={m.intro} onChange={(x) => put({ intro: x.target.value })} placeholder={'يهدف التمرين إلى دراسة سقوط كرية.\nنترك كرية كتلتها $m=5,0\\,\\mathrm{g}$ تسقط دون سرعة ابتدائية…'} /></label>
        <div className="acts"><button className="btn ghost sm" onClick={() => file.current?.click()}><Icon n="camera" s={18} /> {m.img ? 'بدّل الرسم' : 'أضف رسما أو صورة'}</button>{m.img && <button className="lnk" onClick={() => put({ img: undefined })}>احذف الرسم</button>}<input ref={file} type="file" accept="image/*" hidden onChange={(x) => { pic(x.target.files?.[0]); x.target.value = '' }} /></div>
        {msg && <p className="bad" role="alert">{msg}</p>}
        <details><summary>كيف أكتب معادلة أو جدولا؟</summary><ul className="how"><li>كسر: انقر <code dir="ltr">a/b</code> واكتب البسط، ثم انقره مرة ثانية لتنتقل إلى المقام.</li><li>معادلة في سطر وحدها: <code dir="ltr">{'$$ v=\\sqrt{2gh} $$'}</code></li><li>جدول: كل سطر منه في سطر، مثل <code dir="ltr">| t (s) | 0 | 1 |</code></li><li>قائمة: ابدأ السطر بـ <code dir="ltr">- </code></li><li>السطر الذي يبدأ بـ <code dir="ltr">~</code> رسم من التطبيق: اتركه أو احذفه كاملا.</li></ul></details>
      </section>
      <section className="pane form"><h2>الأسئلة</h2>
        {m.qs.map((x, i) => <fieldset key={i} className="qrow"><legend>السؤال {i + 1}</legend>
          <label><small>السؤال</small><textarea rows={2} value={x.q} onChange={(y) => row(i, { q: y.target.value })} /></label>
          <label><small>الإجابة النموذجية</small><textarea rows={3} value={x.a} onChange={(y) => row(i, { a: y.target.value })} /></label>
          <span className="acts">{i > 0 && <button className="lnk" onClick={() => { const n = [...m.qs]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; put({ qs: n }) }}>قدّمه</button>}{m.qs.length > 1 && <button className="lnk bad" onClick={() => put({ qs: m.qs.filter((_, j) => j !== i) })}>احذفه</button>}</span></fieldset>)}
        {m.qs.length < 14 && <button className="btn ghost sm" onClick={() => put({ qs: [...m.qs, { q: '', a: '' }] })}><Icon n="plus" s={18} /> سؤال آخر</button>}</section>
      <div className="acts"><button className="btn" disabled={!ready} onClick={done}>{at ? 'ضعه في الورقة' : 'احفظ'}</button><button className="btn ghost" onClick={out}>تراجع</button>{old && <button className="lnk bad" onClick={() => { drop(m.id); out() }}>احذف التمرين من جهازي</button>}</div>
      {!ready && <p className="muted">اكتب سؤالا واحدا على الأقل.</p>}</div>
      <section className="bview"><article className="prose exsheet paper"><h2 className="ename">كما يظهر في الورقة</h2>
        {e.intro.length || m.img || ready ? <><Blocks bs={e.intro} />{m.img && <img className="eimg" src={m.img} alt="" />}<ol className="mq">{e.steps.map((x, i) => <li key={i}><p><Rich s={x.q} /></p>{x.a.length > 0 && <div className="sol"><Blocks bs={x.a} /></div>}</li>)}</ol></> : <p className="muted">يظهر التمرين هنا وأنت تكتب.</p>}</article></section></div></div>
}
