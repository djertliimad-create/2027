/** يفصل الرموز المركبة إلى أصل ودليل سفلي: uC → u + C */
const RE = /(uC|uR|uL|ub|vlim|vx|vz|xmax|xf|xP|zS|EC|EL|El|Ec|Epe|Epp|Em|Nd|VE|pHE|pKa|Rc|nA|nB|Qr|tS|tP|tf|rf|Xm)(?![A-Za-zأ-ي])/g
const CUT: Record<string, number> = { pHE: 2, pKa: 2 }
export function symParts(s: string): { t: string; sub?: boolean }[] {
  const out: { t: string; sub?: boolean }[] = []; let i = 0
  for (const m of s.matchAll(RE)) {
    if (m.index > 0 && /[A-Za-z]/.test(s[m.index - 1])) continue
    if (m.index > i) out.push({ t: s.slice(i, m.index) })
    const c = CUT[m[0]] ?? 1
    out.push({ t: m[0].slice(0, c) }, { t: m[0].slice(c), sub: true }); i = m.index + m[0].length
  }
  if (i < s.length) out.push({ t: s.slice(i) })
  return out
}
