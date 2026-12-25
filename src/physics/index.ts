/** نماذج فيزيائية خالصة: كل دالة تعطي حالة الجملة عند أي لحظة t، بوحدات الجملة الدولية ما لم يُذكر غير ذلك. */

export const PHYS = {
  g: 9.8, G: 6.67e-11, F: 96500, NA: 6.022e23, h: 6.626e-34, c: 2.998e8, eV: 1.602e-19,
  mp: 1.007276, mn: 1.008665, me: 0.00054858, u2MeV: 931.5, Kw: 1e-14,
}

/* ---------- حركية كيميائية ---------- */
/** ثابت سرعة ظاهري (s⁻¹) لتفاعل بيروكسوديكبريتات مع اليودور، نموذج مبسط من الرتبة الأولى. */
export function rateConstant(tempC: number, iodide: number, catalyst: boolean) {
  const T = tempC + 273.15
  return 0.006 * iodide * Math.exp((-52000 / 8.314) * (1 / T - 1 / 298.15)) * (catalyst ? 5 : 1)
}
export const progress1 = (xmax: number, k: number, t: number) => xmax * (1 - Math.exp(-k * t))

/* ---------- نووي ---------- */
export const remaining = (n0: number, half: number, t: number) => n0 * Math.pow(2, -t / half)
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
/** لحظات تفكك عشوائية لكل نواة، بوحدة زمن نصف العمر. */
export function decayTimes(n: number, seed: number) {
  const r = rng(seed * 7919 + 13)
  return Float64Array.from({ length: n }, () => -Math.log2(1 - r()))
}
export interface Nuclide { sym: string; Z: number; A: number; atomic: number }
export const NUCLIDES: Nuclide[] = [
  { sym: 'H', Z: 1, A: 2, atomic: 2.014102 },
  { sym: 'H', Z: 1, A: 3, atomic: 3.016049 },
  { sym: 'He', Z: 2, A: 3, atomic: 3.016029 },
  { sym: 'He', Z: 2, A: 4, atomic: 4.002603 },
  { sym: 'Li', Z: 3, A: 7, atomic: 7.016003 },
  { sym: 'C', Z: 6, A: 12, atomic: 12 },
  { sym: 'C', Z: 6, A: 14, atomic: 14.003242 },
  { sym: 'O', Z: 8, A: 16, atomic: 15.994915 },
  { sym: 'Fe', Z: 26, A: 56, atomic: 55.934936 },
  { sym: 'Ni', Z: 28, A: 62, atomic: 61.928345 },
  { sym: 'Kr', Z: 36, A: 93, atomic: 92.931274 },
  { sym: 'I', Z: 53, A: 131, atomic: 130.906126 },
  { sym: 'Ba', Z: 56, A: 140, atomic: 139.910606 },
  { sym: 'Po', Z: 84, A: 210, atomic: 209.982874 },
  { sym: 'U', Z: 92, A: 235, atomic: 235.04393 },
  { sym: 'U', Z: 92, A: 238, atomic: 238.050788 },
]
export function binding(n: Nuclide) {
  const m = n.atomic - n.Z * PHYS.me
  const dm = n.Z * PHYS.mp + (n.A - n.Z) * PHYS.mn - m
  const El = dm * PHYS.u2MeV
  return { m, dm, El, perNucleon: El / n.A }
}

/* ---------- كهرباء ---------- */
export function rc(R: number, C: number, E: number, t: number, charge: boolean) {
  const tau = R * C, e = Math.exp(-t / tau)
  const uC = charge ? E * (1 - e) : E * e
  const i = charge ? (E / R) * e : (-E / R) * e
  return { tau, uC, uR: R * i, i, q: C * uC, W: 0.5 * C * uC * uC }
}
/** ناقل أومي R على التسلسل مع وشيعة (L, r). uL = L·di/dt و ub = uL + r·i */
export function rl(R: number, L: number, E: number, t: number, on: boolean, r = 0) {
  const tau = L / (R + r), e = Math.exp(-t / tau), I0 = E / (R + r)
  const i = on ? I0 * (1 - e) : I0 * e
  const uL = on ? E * e : -E * e
  return { tau, i, uL, ub: uL + r * i, uR: R * i, W: 0.5 * L * i * i, I0 }
}
/** مهتز متخامد حر: x(0)=1، v(0)=0، بالمعادلة x'' + 2δx' + ω₀²x = 0 */
export function damped(w0: number, delta: number, t: number) {
  const d = w0 * w0 - delta * delta
  const e = Math.exp(-delta * t)
  if (Math.abs(d) < 1e-9 * w0 * w0) return { x: e * (1 + delta * t), v: -e * w0 * w0 * t }
  if (d > 0) {
    // بقايا الحساب العشري عند المرور بالصفر تُحذف (cos(π/2) = 6×10⁻¹⁷)
    const w = Math.sqrt(d), z = (v: number) => (Math.abs(v) < 1e-13 ? 0 : v)
    return { x: e * z(Math.cos(w * t) + (delta / w) * Math.sin(w * t)), v: (-e * w0 * w0 * z(Math.sin(w * t))) / w }
  }
  const s = Math.sqrt(-d), a = -delta + s, b = -delta - s
  const ea = Math.exp(a * t), eb = Math.exp(b * t)
  return { x: (a * eb - b * ea) / (a - b), v: (a * b * (eb - ea)) / (a - b) }
}
export function rlc(L: number, C: number, R: number, E: number, t: number) {
  const w0 = 1 / Math.sqrt(L * C), s = damped(w0, R / (2 * L), t)
  const q = C * E * s.x, i = C * E * s.v
  return { q, i, uC: q / C, WC: (q * q) / (2 * C), WL: 0.5 * L * i * i, T0: (2 * Math.PI) / w0, Rc: 2 * Math.sqrt(L / C) }
}

/* ---------- حمض–أساس ---------- */
export interface Titrant { kind: 'acid' | 'base'; pKa: number; ca: number; va: number; cb: number }
/** pH المزيج بعد إضافة حجم vb من المحلول المعاير (معادلة الحياد الكهربائي محلولة عدديا). */
export function pH(s: Titrant, vb: number) {
  const V = s.va + vb, Ca = (s.ca * s.va) / V, Cb = (s.cb * vb) / V, Ka = Math.pow(10, -s.pKa)
  const f = (p: number) => {
    const h = Math.pow(10, -p), oh = PHYS.Kw / h
    return s.kind === 'acid'
      ? h + Cb - oh - (Ca * Ka) / (Ka + h)
      : h + (Ca * h) / (Ka + h) - oh - Cb
  }
  let lo = -1, hi = 15
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m }
  return (lo + hi) / 2
}

/** الناقليات النوعية الشاردية عند 25°C، بـ mS·m²/mol */
export const LAMBDA = { H3O: 35.0, OH: 19.9, Na: 5.01, Cl: 7.63, NH4: 7.35 }
/** الناقلية النوعية (S/m) مصححة من التمديد: σ·(Va+Vb)/Va، فتصبح قطعا مستقيمة. lam: ناقلية الشاردة A⁻ أو BH⁺. */
export function sigma(s: Titrant, vb: number, lam: number) {
  const V = s.va + vb, h = Math.pow(10, -pH(s, vb)), Ka = Math.pow(10, -s.pKa), C = (s.ca * s.va) / V, added = (s.cb * vb) / V
  const ion = s.kind === 'acid' ? (C * Ka) / (Ka + h) : (C * h) / (Ka + h)
  return (LAMBDA.H3O * h + (LAMBDA.OH * PHYS.Kw) / h + lam * ion + (s.kind === 'acid' ? LAMBDA.Na : LAMBDA.Cl) * added) * (V / s.va)
}

/* ---------- ميكانيك ---------- */
export function fall(m: number, k: number, ratio: number, t: number) {
  const gEff = PHYS.g * (1 - ratio), vl = (m * gEff) / k, tau = m / k, e = Math.exp(-t / tau)
  const v = vl * (1 - e)
  return { v, a: gEff * e, z: vl * (t - tau * (1 - e)), vl, tau, P: m * PHYS.g, Pi: m * PHYS.g * ratio, f: k * v }
}
/** المحور (Oz) شاقولي نحو الأعلى، والقذف من الارتفاع h */
export function projectile(v0: number, alphaDeg: number, h: number, g: number) {
  const a = (alphaDeg * Math.PI) / 180, vx = v0 * Math.cos(a), vz0 = v0 * Math.sin(a)
  const tf = (vz0 + Math.sqrt(vz0 * vz0 + 2 * g * h)) / g
  return {
    vx, vz0, tf, range: vx * tf, tTop: vz0 / g, top: h + (vz0 * vz0) / (2 * g),
    at: (t: number) => ({ x: vx * t, z: h + vz0 * t - 0.5 * g * t * t, vz: vz0 - g * t }),
  }
}
export const PLANETS = [
  { name: 'الأرض', M: 5.97e24, R: 6.38e6, day: 86160 },
  { name: 'القمر', M: 7.342e22, R: 1.737e6, day: 2360591 },
  { name: 'المريخ', M: 6.417e23, R: 3.39e6, day: 88643 },
  { name: 'المشتري', M: 1.898e27, R: 6.9911e7, day: 35730 },
]
export function orbit(M: number, a: number, e: number, t: number) {
  const mu = PHYS.G * M, T = 2 * Math.PI * Math.sqrt(a ** 3 / mu), Mm = ((2 * Math.PI * t) / T) % (2 * Math.PI)
  let E = Mm
  for (let i = 0; i < 12; i++) E -= (E - e * Math.sin(E) - Mm) / (1 - e * Math.cos(E))
  const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E), r = a * (1 - e * Math.cos(E))
  return { T, x, y, r, v: Math.sqrt(mu * (2 / r - 1 / a)), g: mu / (r * r) }
}
/** مستوي مائل بـ α (أو أفقي عند α = 0). F قوة جر في جهة النزول تصنع الزاوية β مع المستوي. */
export function incline(m: number, alphaDeg: number, f: number, F = 0, betaDeg = 0) {
  const a = (alphaDeg * Math.PI) / 180, b = (betaDeg * Math.PI) / 180, P = m * PHYS.g, px = P * Math.sin(a), along = px + F * Math.cos(b)
  const moving = along > f, N = P * Math.cos(a) - F * Math.sin(b)
  return { P, N: Math.max(0, N), lift: N < 0, px, Fx: F * Math.cos(b), along, f: moving ? f : along, a: moving ? (along - f) / m : 0, moving }
}
/** حل عددي لمعادلة النواس البسيط θ'' = −(g/L) sin θ */
export function pendulumTable(L: number, theta0: number, g: number, T: number, n = 1200) {
  const dt = T / n, th = new Float64Array(n + 1), w = new Float64Array(n + 1), k = g / L
  th[0] = theta0
  for (let i = 0; i < n; i++) {
    const a = th[i], b = w[i]
    const k1 = b, l1 = -k * Math.sin(a)
    const k2 = b + (dt / 2) * l1, l2 = -k * Math.sin(a + (dt / 2) * k1)
    const k3 = b + (dt / 2) * l2, l3 = -k * Math.sin(a + (dt / 2) * k2)
    const k4 = b + dt * l3, l4 = -k * Math.sin(a + dt * k3)
    th[i + 1] = a + (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4)
    w[i + 1] = b + (dt / 6) * (l1 + 2 * l2 + 2 * l3 + l4)
  }
  return { dt, th, w }
}
export function pendulumPeriod(L: number, theta0: number, g: number) {
  let a = 1, b = Math.cos(theta0 / 2)
  for (let i = 0; i < 8; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)]
  return (2 * Math.PI * Math.sqrt(L / g)) / a
}

/* ---------- ذرة الهيدروجين ---------- */
export const levelE = (n: number) => -13.6 / (n * n)
export const wavelength = (dE: number) => 1239.84 / Math.abs(dE)
export function wlColor(nm: number) {
  if (nm < 380) return '#7a3cff'
  if (nm > 750) return '#8c1d1d'
  let r = 0, g = 0, b = 0
  if (nm < 440) { r = (440 - nm) / 60; b = 1 } else if (nm < 490) { g = (nm - 440) / 50; b = 1 }
  else if (nm < 510) { g = 1; b = (510 - nm) / 20 } else if (nm < 580) { r = (nm - 510) / 70; g = 1 }
  else if (nm < 645) { r = 1; g = (645 - nm) / 65 } else r = 1
  return '#' + [r, g, b].map((v) => Math.round(255 * Math.pow(v, 0.8)).toString(16).padStart(2, '0')).join('')
}

/* ---------- كيمياء: أعمدة وأسترة ---------- */
export const ALCOHOLS = [
  { name: 'أولي', K: 4, r: 0.667 },
  { name: 'ثانوي', K: 2.25, r: 0.6 },
  { name: 'ثالثي', K: 0.00277, r: 0.05 },
]
export function esterEq(na: number, nb: number, K: number) {
  if (Math.abs(K - 1) < 1e-9) return (na * nb) / (na + nb)
  const A = K - 1, B = -K * (na + nb), C = K * na * nb
  return (-B - Math.sqrt(B * B - 4 * A * C)) / (2 * A)
}
const cache = new Map<string, Float64Array>()
/** x(t) للأسترة على [0, T] (بالساعات)؛ removeWater ينزع الماء باستمرار. */
export function esterTable(na: number, nb: number, K: number, k: number, removeWater: boolean, T: number, n = 600) {
  const key = [na, nb, K, k, removeWater, T, n].join()
  let x = cache.get(key)
  if (!x) {
    x = new Float64Array(n + 1)
    const sub = 40, dt = T / n / sub
    for (let i = 0; i < n; i++) {
      let v = x[i]
      for (let j = 0; j < sub; j++) v += dt * k * ((na - v) * (nb - v) - (removeWater ? 0 : (v * v) / K))
      x[i + 1] = Math.min(v, na, nb)
    }
    if (cache.size > 40) cache.clear()
    cache.set(key, x)
  }
  return x
}
export function sample(tab: Float64Array, T: number, t: number) {
  const p = Math.max(0, Math.min(1, t / T)) * (tab.length - 1), i = Math.min(tab.length - 2, Math.floor(p))
  return tab[i] + (tab[i + 1] - tab[i]) * (p - i)
}
