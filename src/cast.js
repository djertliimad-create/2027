// The little gear that presents the lessons, plus the 2D effects around it (confetti, countdown, drifting gears).
import { TAU, PI, clamp, lerp, ease, pop } from './kit.js';
const hash = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

export function cog(g, x, y, r, n, a, depth = .2) { // gear silhouette
  g.beginPath(); const d = PI / n; for (let i = 0; i < n; i++) { const c = a + i * TAU / n, R = r, q = r * (1 - depth); g.lineTo(x + q * Math.cos(c - d * .62), y + q * Math.sin(c - d * .62)); g.lineTo(x + R * Math.cos(c - d * .36), y + R * Math.sin(c - d * .36)); g.lineTo(x + R * Math.cos(c + d * .36), y + R * Math.sin(c + d * .36)); g.lineTo(x + q * Math.cos(c + d * .62), y + q * Math.sin(c + d * .62)); } g.closePath();
}
/** mood: 0 = talking, 1 = thinking, 2 = happy. talk 0..1 opens the mouth. look = [x, y] in -1..1. wave 0..1 raises the hand. */
export function mascot(g, x, y, r, { t = 0, talk = 0, mood = 0, look = [0, 0], wave = 0, s = 1 } = {}) {
  if (s < .01) return; g.save(); g.translate(x, y + (mood === 2 ? -Math.abs(Math.sin(t * 6.5)) * r * .22 : Math.sin(t * 2.1) * r * .025)); g.scale(s, s); g.rotate(Math.sin(t * 1.7) * .05); g.lineJoin = g.lineCap = 'round';
  if (wave > .01) { const a = -.95 + Math.sin(t * 9) * .32, ex = r * 1.02, ey = r * .12; g.strokeStyle = '#d99a00'; g.lineWidth = r * .15; g.beginPath(); g.moveTo(r * .7, r * .2); g.quadraticCurveTo(ex, ey + r * .25, r * .92 + Math.cos(a) * r * .75 * wave, ey + Math.sin(a) * r * .75 * wave); g.stroke(); g.fillStyle = '#fff'; g.strokeStyle = '#1a2230'; g.lineWidth = r * .045; g.beginPath(); g.arc(r * .92 + Math.cos(a) * r * .8 * wave, ey + Math.sin(a) * r * .8 * wave, r * .19, 0, 7); g.fill(); g.stroke(); }
  cog(g, 0, r * .05, r, 10, t * .35, .19); g.fillStyle = '#c98a00'; g.fill(); cog(g, 0, 0, r, 10, t * .35, .19); g.fillStyle = '#ffc21a'; g.fill(); g.strokeStyle = '#1a2230'; g.lineWidth = r * .05; g.stroke();
  g.fillStyle = '#ffe07a'; g.beginPath(); g.arc(0, 0, r * .68, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-r * .28, -r * .44, r * .2, r * .08, -.6, 0, 7); g.fill();
  const bl = (t % 3.4) < .13 ? .1 : 1; for (const q of [-1, 1]) { const ex = q * r * .25, ey = -r * .12; if (mood === 2) { g.strokeStyle = '#1a2230'; g.lineWidth = r * .075; g.beginPath(); g.arc(ex, ey + r * .06, r * .14, PI * 1.08, PI * 1.92); g.stroke(); continue; }
    g.fillStyle = '#fff'; g.strokeStyle = '#1a2230'; g.lineWidth = r * .035; g.beginPath(); g.ellipse(ex, ey, r * .18, r * .22 * bl, 0, 0, 7); g.fill(); g.stroke(); if (bl > .5) { const px = ex + look[0] * r * .08, py = ey + look[1] * r * .1; g.fillStyle = '#1a2230'; g.beginPath(); g.arc(px, py, r * .1, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(px + r * .035, py - r * .04, r * .035, 0, 7); g.fill(); }
    if (mood === 1) { g.lineWidth = r * .06; g.beginPath(); g.moveTo(ex - r * .14, ey - r * (.32 + .07 * q)); g.lineTo(ex + r * .14, ey - r * (.32 - .03 * q)); g.stroke(); } }
  g.fillStyle = 'rgba(240,110,80,.35)'; for (const q of [-1, 1]) { g.beginPath(); g.arc(q * r * .45, r * .16, r * .1, 0, 7); g.fill(); }
  g.strokeStyle = '#1a2230'; g.lineWidth = r * .06; const my = r * .27; if (mood === 2) { g.fillStyle = '#7a1f2b'; g.beginPath(); g.arc(0, my - r * .06, r * .24, 0, PI); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ef6f6c'; g.beginPath(); g.ellipse(0, my + r * .1, r * .12, r * .06, 0, 0, 7); g.fill(); }
  else if (mood === 1) { g.beginPath(); g.moveTo(-r * .1, my + r * .04); g.quadraticCurveTo(r * .04, my - r * .04, r * .16, my + r * .02); g.stroke(); }
  else if (talk > .06) { g.fillStyle = '#7a1f2b'; g.beginPath(); g.ellipse(0, my, r * (.17 - .03 * talk), r * (.03 + .17 * talk), 0, 0, 7); g.fill(); g.stroke(); }
  else { g.beginPath(); g.arc(0, my - r * .14, r * .22, .5, PI - .5); g.stroke(); }
  g.restore();
}
export function drift(g, w, h, t, color, alpha, n = 5, seed = 1) { // slow gears in the background
  g.save(); g.globalAlpha = alpha; g.fillStyle = color; for (let i = 0; i < n; i++) { const r = 60 + 130 * hash(seed + i * 3.1), x = ((hash(seed + i * 7.7) * (w + 400) + t * (6 + 8 * hash(seed + i))) % (w + 400)) - 200, y = h * hash(seed + i * 5.3) + 26 * Math.sin(t * .4 + i * 2), a = t * (i % 2 ? .22 : -.18) + i; cog(g, x, y, r, 9 + i % 4, a, .18); g.moveTo(x + r * .42, y); g.arc(x, y, r * .42, 0, TAU, true); g.fill(); } g.restore();
}
export function confetti(g, x, y, s, n = 90) { // s = seconds since the burst
  if (s <= 0 || s > 3.4) return; const C = ['#ffc21a', '#e0413c', '#2f7de0', '#35a860', '#8e5bd0', '#fff']; g.save(); for (let i = 0; i < n; i++) { const a = -PI / 2 + (hash(i) - .5) * 2.7, v = 620 + 780 * hash(i + 50), k = 1 - Math.exp(-2.2 * s), px = x + Math.cos(a) * v * k * .62 + 22 * Math.sin(s * 5 + i), py = y + Math.sin(a) * v * k * .55 + 190 * s * s * (.55 + .5 * hash(i + 9)); g.save(); g.globalAlpha = clamp((3.4 - s) / .8); g.translate(px, py); g.rotate(s * (4 + 7 * hash(i + 3)) * (i % 2 ? 1 : -1)); g.scale(1, Math.cos(s * (6 + 5 * hash(i + 4)) + i)); g.fillStyle = C[i % C.length]; if (i % 3) g.fillRect(-9, -5, 18, 10); else { g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill(); } g.restore(); } g.restore();
}
export const tick = (g, x, y, r, k, c = '#fff', w = r * .22) => { // check mark drawn progressively
  if (k <= 0) return; const p = [[-.42, .02], [-.1, .34], [.46, -.32]], L1 = .45, a = clamp(k / L1), b = clamp((k - L1) / (1 - L1)); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x + p[0][0] * r, y + p[0][1] * r); g.lineTo(x + lerp(p[0][0], p[1][0], a) * r, y + lerp(p[0][1], p[1][1], a) * r); if (b > 0) g.lineTo(x + lerp(p[1][0], p[2][0], b) * r, y + lerp(p[1][1], p[2][1], b) * r); g.stroke();
};
