/** يوزع محتوى مكتوبا على صفحات متساوية الارتفاع: لا ينقطع سطر ولا علاقة ولا رسم ولا صف جدول، ولا يبقى عنوان وحده في أسفل الصفحة. */
export interface Page { H: number; gap: number; top: number; bot: number; pad: number }
interface Leaf { els: HTMLElement[]; keep: boolean; tr?: boolean; table?: HTMLElement }
const kids = (e: Element) => [...e.children].filter((x): x is HTMLElement => x instanceof HTMLElement && !x.hidden)
/** الأبناء المتجاورون على نفس السطر (شبكة رسوم أو قوانين أو رموز) كتلة واحدة */
const rows = (els: HTMLElement[]) => {
  const out: HTMLElement[][] = []; let y = NaN
  for (const e of els) { const t = e.getBoundingClientRect().top; if (Math.abs(t - y) < 3) out[out.length - 1].push(e); else out.push([e]); y = t }
  return out
}
const LEAD = '.figs,.scroll,.math,.step,.syms,.laws,ul,ol'
function leaves(e: HTMLElement, h: (e: Element) => number, max: number, out: Leaf[]) {
  const one = (keep = false) => out.push({ els: [e], keep }), all = (xs: HTMLElement[]) => xs.forEach((x) => leaves(x, h, max, out))
  if (e.matches('section:not(.law),.sb,details>div')) all(kids(e))
  else if (e.matches('header,h2,h3,summary')) one(true)
  else if (e.matches('details')) all((e as HTMLDetailsElement).open ? kids(e) : kids(e).slice(0, 1))
  else if (e.matches('ul,ol')) kids(e).forEach((x) => out.push({ els: [x], keep: false }))
  else if (e.matches('.syms,.figs,.laws')) for (const r of rows(kids(e))) { if (r.length === 1 && r[0].matches('.law') && h(r[0]) > max) all(kids(r[0])); else out.push({ els: r, keep: false }) }
  else if (e.matches('.scroll') && h(e) > max * 0.42) {
    const rs = [...e.querySelectorAll<HTMLElement>('tbody>tr')]
    rs.forEach((r, i) => out.push(i ? { els: [r], keep: i === rs.length - 2, tr: true, table: e } : { els: [e, r], keep: rs.length > 1, table: e }))
  } else one(e.matches('p') && !!e.nextElementSibling?.matches(LEAD) && (/[:：]\s*$/.test(e.textContent ?? '') || !!e.nextElementSibling?.matches('.figs,.scroll') || !!e.querySelector(':scope>strong:first-child:last-child')))
}
export function clear(flow: HTMLElement) {
  flow.querySelectorAll('.brk').forEach((x) => x.remove())
  flow.querySelectorAll<HTMLElement | SVGElement>('[data-pg]').forEach((x) => { x.style.marginTop = x.style.zoom = x.style.fontSize = x.style.maxWidth = x.style.padding = ''; x.removeAttribute('data-pg') })
}
/** تصغير طفيف لما هو أعرض من الورقة: على الورق لا يوجد تمرير أفقي */
function fit(flow: HTMLElement) {
  flow.querySelectorAll<HTMLElement>('.scroll').forEach((w) => {
    const t = w.firstElementChild as HTMLElement
    for (let k = 0; k < 4 && w.scrollWidth > w.clientWidth + 1; k++) { t.dataset.pg = ''; t.style.fontSize = `${Math.max(9, parseFloat(getComputedStyle(t).fontSize) * Math.min(0.97, w.clientWidth / w.scrollWidth))}px` }
    if (w.scrollWidth > w.clientWidth + 1) t.querySelectorAll<HTMLElement>('th,td').forEach((c) => { c.dataset.pg = ''; c.style.padding = '3px 4px' })
  })
}
export function paginate(flow: HTMLElement, scale: number, pg: Page): number {
  clear(flow); fit(flow)
  const PH = pg.H + pg.gap, max = pg.H - pg.top - pg.bot - pg.pad, base = () => flow.getBoundingClientRect().top
  const top = (e: Element) => (e.getBoundingClientRect().top - base()) / scale, bottom = (e: Element) => (e.getBoundingClientRect().bottom - base()) / scale, h = (e: Element) => bottom(e) - top(e)
  const ls: Leaf[] = []; kids(flow).forEach((e) => leaves(e, h, max, ls))
  const y0 = (l: Leaf) => top(l.els[0]), y1 = (l: Leaf) => (l.table && !l.tr ? bottom(l.els[1]) : Math.max(...l.els.map(bottom)))
  const push = (l: Leaf, to: number) => {
    if (l.tr) {
      const r = l.els[0] as HTMLTableRowElement, s = document.createElement('tr'), c = document.createElement('td'), head = l.table!.querySelector('thead')?.rows[0].cloneNode(true) as HTMLElement | undefined
      s.className = 'brk'; c.colSpan = 99; s.append(c); r.before(s); if (head) { head.classList.add('brk'); s.after(head) }
      const aim = head ?? r; for (let k = 0; k < 3; k++) c.style.height = `${Math.max(0, (parseFloat(c.style.height) || h(s)) + to - top(aim))}px`
      return
    }
    // أول ابن يدفع معه إطاره (البرهان مثلا) حتى لا يبقى طرف الإطار في الصفحة السابقة
    let els = l.table ? [l.els[0]] : l.els; while (els[0] !== flow && els[0].parentElement !== flow && kids(els[0].parentElement!)[0] === els[0]) els = [els[0].parentElement!]
    const m0 = els.map((e) => parseFloat(getComputedStyle(e).marginTop) || 0); let add = to - top(l.els[0])
    for (let k = 0; k < 3; k++) { els.forEach((e, i) => { e.dataset.pg = ''; e.style.marginTop = `${m0[i] + add}px` }); const miss = to - top(l.els[0]); if (Math.abs(miss) < 0.5) break; add += miss }
  }
  // تصغير الرسم وحده داخل إطاره حتى تبلغ الكتلة الارتفاع المطلوب؛ لا يقل عن ثلثي حجمه
  const shrink = (l: Leaf, target: number, min = 0.66) => {
    const vs = l.els.flatMap((e) => [...e.querySelectorAll<SVGElement>(':scope>svg')]), w0 = vs.map((v) => v.getBoundingClientRect().width / scale)
    if (!vs.length || !l.els[0].closest('.figs')) return false
    for (const k of [0.94, 0.88, 0.82, 0.76, 0.7, min]) { vs.forEach((v, i) => { v.dataset.pg = ''; v.style.maxWidth = `${w0[i] * k}px` }); if (y1(l) - y0(l) <= target) return true }
    vs.forEach((v) => { v.style.maxWidth = '' }); return false
  }
  let settled = -1
  for (let i = 0; i < ls.length; i++) {
    const l = ls[i]
    // كتلة أطول من صفحة كاملة: يصغر رسمها، وإلا صغرت كلها
    const tall = y1(l) - y0(l); if (tall > max && !l.tr && !l.table && !shrink(l, max, 0.5)) l.els.forEach((e) => { e.dataset.pg = ''; e.style.zoom = String((max / tall) * 0.98) })
    let j = i; while (ls[j].keep && j + 1 < ls.length) j++
    const a = y0(l), p = Math.floor((a + 1) / PH), band = l.els[0].matches('h2'), start = (q: number) => q * PH + (q ? pg.top + (band ? -1 : pg.pad) : 0), end = p * PH + pg.H - pg.bot, room = end - a
    if (p && a < start(p) - 1) { push(l, start(p)); if (!l.tr) i--; continue }
    let b = y1(ls[j]); if (b - a > max) b = y1(l)
    if (i <= settled || b <= end + 1 || a <= start(p) + pg.pad + 2) continue
    const f = ls[j], law = f.els.length === 1 && f.els[0].matches('.law') && kids(f.els[0]).length > 1
    // رسم ينقصه القليل ليدخل في بقية الصفحة: يصغر قليلا بدل أن يترك فراغا كبيرا
    if (room > max * 0.2 && shrink(f, end - y0(f))) continue
    // بطاقة قانون طويلة تكمل في الصفحة التالية بدل أن تترك فراغا كبيرا
    if (law && end - y0(f) > max * 0.2) { const xs: Leaf[] = []; kids(f.els[0]).forEach((e) => leaves(e, h, max, xs)); ls.splice(j, 1, ...xs); i--; continue }
    // العنوان والجملة يبقيان، والرسم الذي يليهما ينتقل وحده
    let q = j - 1; while (q >= i && (ls[q].els[0].matches('h2,h3,summary,header') || y1(ls[q]) > end + 1)) q--
    if (q >= i && room > max * 0.3) { settled = q; continue }
    push(l, start(p + 1))
  }
  return Math.max(1, Math.floor((Math.max(...ls.map(y1)) - 2) / PH) + 1)
}
