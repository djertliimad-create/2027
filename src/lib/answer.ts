/** جواب الأستاذ نص عادي: نحوله إلى فقرات ومعادلات وقوائم. لا يمر أي HTML */
export type Bit = { t: 'h'; s: string } | { t: 'p'; s: string } | { t: 'math'; s: string } | { t: 'ul'; items: string[] } | { t: 'ol'; items: string[]; from: number }
export function parseAnswer(src: string, live = false): Bit[] {
  let s = src.replace(/\r/g, '').replace(/\\\[([\s\S]*?)\\\]/g, (_, x) => `\n$$${x}$$\n`).replace(/\\\(([\s\S]*?)\\\)/g, (_, x) => `$${x.trim()}$`).replace(/`+/g, '')
  if (live) {
    // معادلة لم يكتمل وصولها لا تُعرض ناقصة
    const n = s.split('$$').length - 1; if (n % 2) s = s.slice(0, s.lastIndexOf('$$'))
    else { const at = s.lastIndexOf('\n') + 1, line = s.slice(at).replace(/\$\$[^$]*\$\$/g, ''); if ((line.match(/\$/g) ?? []).length % 2) s = s.slice(0, s.lastIndexOf('$')) }
    s = s.replace(/\\[([]?$|\[\[?[^\]\s]*\]?$/, '')
  }
  const out: Bit[] = []
  s.split(/\$\$([\s\S]+?)\$\$/).forEach((x, k) => {
    if (k % 2) { if (x.trim()) out.push({ t: 'math', s: x.trim().replace(/\n+/g, ' ') }); return }
    let open = false
    for (const raw of x.split('\n')) {
      const l = raw.trim(), last = out[out.length - 1]
      if (!l || /^([-*_]\s*){3,}$/.test(l)) { open = false; continue }
      const h = l.match(/^#{1,6}\s+(.+?)\s*#*$/), u = l.match(/^[-*•]\s+(.+)$/), o = l.match(/^(\d{1,2})[.)]\s+(.+)$/)
      if (h) out.push({ t: 'h', s: h[1].replace(/\*\*/g, '') })
      else if (u) last?.t === 'ul' ? last.items.push(u[1]) : out.push({ t: 'ul', items: [u[1]] })
      else if (o) last?.t === 'ol' && +o[1] === last.from + last.items.length ? last.items.push(o[2]) : out.push({ t: 'ol', items: [o[2]], from: +o[1] })
      else if (/^\s{2,}/.test(raw) && (last?.t === 'ul' || last?.t === 'ol')) last.items[last.items.length - 1] += ' ' + l
      else if (open && last?.t === 'p') last.s += ' ' + l
      else { out.push({ t: 'p', s: l }); open = true; continue }
      open = false
    }
  })
  return out
}
