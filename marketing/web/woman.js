// مقدّمة مرسومة بالمتجهات. كل الحركة دالة في الحالة: نفس الحالة تعطي نفس الصورة.
const L = (a, b, t) => a + (b - a) * t
const SK = ['#f6cfb2', '#eeb996', '#d9946f'], HA = ['#241512', '#3d241c', '#6d4531']
export const svg = `
<defs>
<linearGradient id="gF" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbdcc4"/><stop offset=".55" stop-color="#f5cbad"/><stop offset="1" stop-color="#e9b18e"/></linearGradient>
<linearGradient id="gN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cf8f6c"/><stop offset=".45" stop-color="#eab592"/><stop offset="1" stop-color="#f3c6a7"/></linearGradient>
<linearGradient id="gH" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a3627"/><stop offset=".45" stop-color="#38201a"/><stop offset="1" stop-color="#22130f"/></linearGradient>
<linearGradient id="gHb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26150f"/><stop offset=".6" stop-color="#3a211a"/><stop offset="1" stop-color="#5b3829"/></linearGradient>
<linearGradient id="gJ" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1a8580"/><stop offset=".6" stop-color="#0f6b6b"/><stop offset="1" stop-color="#0a5254"/></linearGradient>
<linearGradient id="gL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22948e"/><stop offset="1" stop-color="#11706f"/></linearGradient>
<linearGradient id="gT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf1"/><stop offset="1" stop-color="#eee3d2"/></linearGradient>
<radialGradient id="gC"><stop offset="0" stop-color="#ee8f80" stop-opacity=".5"/><stop offset="1" stop-color="#ee8f80" stop-opacity="0"/></radialGradient>
<radialGradient id="gI" cx=".5" cy=".62" r=".55"><stop offset="0" stop-color="#a8693a"/><stop offset=".6" stop-color="#6b3d20"/><stop offset="1" stop-color="#341a0d"/></radialGradient>
<linearGradient id="gLip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9505a"/><stop offset="1" stop-color="#dd6f74"/></linearGradient>
<linearGradient id="gA0" gradientUnits="userSpaceOnUse" x1="0" y1="800" x2="0" y2="905"><stop offset="0" stop-color="#0a4c4e" stop-opacity="0"/><stop offset="1" stop-color="#0a4c4e"/></linearGradient><linearGradient id="gA1" gradientUnits="userSpaceOnUse" x1="0" y1="800" x2="0" y2="905"><stop offset="0" stop-color="#14736f" stop-opacity="0"/><stop offset="1" stop-color="#14736f"/></linearGradient><linearGradient id="gA2" gradientUnits="userSpaceOnUse" x1="0" y1="800" x2="0" y2="905"><stop offset="0" stop-color="#0f6666" stop-opacity="0"/><stop offset="1" stop-color="#0f6666"/></linearGradient><clipPath id="cL"><path id="eL"/></clipPath><clipPath id="cR"><path id="eR"/></clipPath><clipPath id="cM"><path id="mIn"/></clipPath>
<clipPath id="cF"><path d="M287 350C286 252 338 212 400 212S514 252 513 350C514 424 502 470 470 508 446 536 424 552 400 552S354 536 330 508C298 470 286 424 287 350Z"/></clipPath>
<filter id="b3" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="2.4"/></filter><filter id="b6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter><filter id="b14" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
</defs>
<g id="all">
<g id="hairB"><path fill="url(#gHb)" d="M400 150C286 146 244 236 250 352 254 438 226 500 214 574 202 652 236 716 292 730 340 740 372 700 400 700S462 740 508 730C566 716 600 652 586 574 574 500 546 438 550 352 556 236 514 146 400 150Z"/>
<path fill="none" stroke="#7a4e38" stroke-opacity=".55" stroke-width="5" stroke-linecap="round" d="M252 470C238 540 222 590 238 650M276 500C258 570 250 620 268 690M548 470C562 540 578 590 562 650M524 500C542 570 550 620 532 690"/></g>
<g id="body">
<path fill="url(#gN)" d="M350 480C352 560 350 600 318 628L400 720 482 628C450 600 448 560 450 480Z"/>
<path fill="#b87250" fill-opacity=".45" filter="url(#b6)" d="M350 540C372 574 428 574 450 540L452 580C430 604 370 604 348 580Z"/>
<path fill="url(#gT)" d="M322 620C346 660 454 660 478 620L520 660 510 1120H290L280 660Z"/>
<path fill="none" stroke="#dccdb8" stroke-width="5" stroke-linecap="round" d="M324 623C348 662 452 662 476 623"/>
<path fill="none" stroke="#d3ad5f" stroke-width="2.5" d="M338 634C352 690 384 716 400 720 416 716 448 690 462 634"/><circle cx="400" cy="727" r="8" fill="#e3bd6b"/><circle cx="400" cy="727" r="3.4" fill="#fff3d4"/>
<path fill="url(#gJ)" d="M320 616C268 640 206 654 178 690 156 720 150 780 148 1120H372C366 900 346 760 320 616Z"/>
<path fill="url(#gJ)" d="M480 616C532 640 594 654 622 690 644 720 650 780 652 1120H428C434 900 454 760 480 616Z"/>
<path fill="url(#gL)" d="M322 612L288 664 268 752 306 762 292 794 384 960C380 850 352 720 322 612Z"/>
<path fill="url(#gL)" d="M478 612L512 664 532 752 494 762 508 794 416 960C420 850 448 720 478 612Z"/>
<path fill="none" stroke="#0a5254" stroke-opacity=".5" stroke-width="3" d="M268 752L306 762 292 794 384 960M532 752L494 762 508 794 416 960"/>
<path fill="none" stroke="#0a5254" stroke-opacity=".55" stroke-width="3.5" stroke-linecap="round" d="M222 800C236 880 238 980 234 1120M578 800C564 880 562 980 566 1120"/><g transform="translate(520 838)"><rect x="-23" y="-23" width="46" height="46" rx="12" fill="#eef6f3"/><g fill="none" stroke="#0f6b6b" stroke-width="3"><ellipse rx="15" ry="6" transform="rotate(35)"/><ellipse rx="15" ry="6" transform="rotate(-35)"/></g><circle r="3.6" fill="#f0a07c"/></g>
</g>
<g id="head">
<g><path fill="#e2a380" d="M290 372C272 360 262 378 268 404 273 430 286 440 298 432ZM510 372C528 360 538 378 532 404 527 430 514 440 502 432Z"/>
<g fill="#e3bd6b"><circle cx="280" cy="440" r="7"/><circle cx="520" cy="440" r="7"/></g></g>
<path fill="url(#gF)" d="M287 350C286 252 338 212 400 212S514 252 513 350C514 424 502 470 470 508 446 536 424 552 400 552S354 536 330 508C298 470 286 424 287 350Z"/>
<g clip-path="url(#cF)"><path fill="#a9633f" fill-opacity=".34" filter="url(#b14)" d="M270 200H530V318C500 262 440 250 372 262 330 272 306 306 296 372L270 380Z"/><path fill="#c57d59" fill-opacity=".34" filter="url(#b14)" d="M520 380C520 470 470 560 400 566 460 520 492 460 500 372Z"/>
<ellipse cx="332" cy="452" rx="40" ry="28" fill="url(#gC)"/><ellipse cx="468" cy="452" rx="40" ry="28" fill="url(#gC)"/></g>
<g id="feat">
<g id="nose"><path fill="#cf8a66" fill-opacity=".34" filter="url(#b6)" d="M408 380C414 420 424 440 422 456 416 466 404 468 398 466Z"/><path fill="none" stroke="#b56d4c" stroke-width="3.2" stroke-linecap="round" d="M383 459C387 465 393 463 396 465 399 468 403 468 406 465 409 463 414 465 418 459"/><ellipse cx="399" cy="436" rx="5" ry="9" fill="#fff" fill-opacity=".38" filter="url(#b3)"/></g>
<g id="eyes"><g fill="#fffdfb"><path id="wL"/><path id="wR"/></g>
<g clip-path="url(#cL)"><g id="iL"><circle r="18.5" fill="#2b150b"/><circle r="17" fill="url(#gI)"/><circle r="7.4" fill="#160a05"/><circle cx="-6" cy="-7" r="5.4" fill="#fff"/><circle cx="6" cy="6" r="2" fill="#fff" fill-opacity=".7"/></g><path id="sL" fill="#5b2f1c" fill-opacity=".22"/></g>
<g clip-path="url(#cR)"><g id="iR"><circle r="18.5" fill="#2b150b"/><circle r="17" fill="url(#gI)"/><circle r="7.4" fill="#160a05"/><circle cx="-6" cy="-7" r="5.4" fill="#fff"/><circle cx="6" cy="6" r="2" fill="#fff" fill-opacity=".7"/></g><path id="sR" fill="#5b2f1c" fill-opacity=".22"/></g>
<g fill="#24120c"><path id="lL"/><path id="lR"/></g>
<g fill="none" stroke="#a96446" stroke-width="2.4" stroke-linecap="round"><path id="kL"/><path id="kR"/><path id="uL" stroke-opacity=".16"/><path id="uR" stroke-opacity=".16"/></g></g>
<g fill="#402419"><path id="bL"/><path id="bR"/></g>
<g id="mouth"><path fill="#5d1720" id="mBg"/><g clip-path="url(#cM)"><path id="tongue" fill="#d4656a"/><path id="teeth" fill="#fffaf6"/></g><path id="lipU" fill="url(#gLip)"/><path id="lipD" fill="url(#gLip)"/><path id="lipS" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/><path id="mLn" fill="none" stroke="#8e2f3a" stroke-width="2.4" stroke-linecap="round"/><path id="dim" fill="none" stroke="#b56d4c" stroke-opacity=".32" stroke-width="2.6" stroke-linecap="round"/><path fill="none" stroke="#c57d59" stroke-opacity=".28" stroke-width="3" stroke-linecap="round" id="chin"/></g>
</g>
<g id="hairF"><path fill="url(#gHb)" d="M262 430C262 500 226 560 222 630 219 690 246 742 306 772 286 726 290 690 296 640 302 590 296 540 288 480Z"/><path fill="url(#gHb)" d="M538 430C538 500 574 560 578 630 581 690 554 742 494 772 514 726 510 690 504 640 498 590 504 540 512 480Z"/><path fill="none" stroke="#8a5b42" stroke-opacity=".5" stroke-width="4" stroke-linecap="round" d="M268 500C262 560 240 600 244 650 247 690 262 720 280 742M284 540C284 590 268 620 272 670M532 500C538 560 560 600 556 650 553 690 538 720 520 742M516 540C516 590 532 620 528 670"/>
<path fill="url(#gH)" d="M432 176C360 140 262 180 256 310 252 386 262 420 246 486 236 530 214 560 224 612 250 590 282 548 288 490 294 430 284 392 300 344 316 300 372 286 430 232 452 212 452 188 432 176Z"/>
<path fill="url(#gH)" d="M408 184C470 138 540 190 546 310 550 386 538 420 554 486 564 530 586 560 576 612 550 590 518 548 512 490 506 430 520 392 502 338 488 292 452 268 428 230 414 210 398 194 408 184Z"/>
<g fill="none" stroke="#9a6a4c" stroke-linecap="round" stroke-opacity=".5" stroke-width="4"><path d="M412 196C344 196 290 238 280 322 276 372 282 410 270 468"/><path d="M400 214C348 226 308 262 298 322"/><path d="M430 200C480 206 516 250 524 322 528 372 520 410 532 468"/></g>
<path fill="none" stroke="#c79a78" stroke-opacity=".35" stroke-width="9" stroke-linecap="round" d="M300 236C326 206 356 192 388 188M470 196C492 206 508 224 518 246"/></g>
</g>
<g id="armR"></g><g id="armL"></g>
</g>`
// يد مرسومة بأصابع مستديرة: open من 0 (مرخية) إلى 1 (مفتوحة)
const hand = (x, y, a, open, flip, point = 0) => {
  const f = (bx, by, deg, len, w) => { const r = deg * Math.PI / 180; const mx = bx + Math.sin(r) * len * .55, my = by - Math.cos(r) * len * .55, r2 = r + (1 - open) * .55; const ex = mx + Math.sin(r2) * len * .45, ey = my - Math.cos(r2) * len * .45; return [`M${bx} ${by}Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`, w] }
  const s = L(3, 9, open), k = point, F = [f(-19, -46, -s * 1.6, L(50, 50, k), 15), f(-6, -52, -s * .4, L(57, 26, k), 15.5), f(7, -51, s * .7, L(53, 24, k), 15), f(19, -45, s * 1.9, L(42, 20, k), 13)], th = f(-22, -18, L(-34, -58, open), 44, 16)
  const d = (l, c, e) => l.map(([p, w]) => `<path d="${p}" stroke="${c}" stroke-width="${w + e}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('')
  return `<g transform="translate(${x} ${y}) rotate(${a.toFixed(2)}) scale(${flip ? -1.5 : 1.5} 1.5)">${d([th], '#d9946f', 3)}${d(F, '#d9946f', 3)}<path fill="#f3c6a7" stroke="#d9946f" stroke-width="1.6" d="M-20 6C-32 -14 -30 -44 -22 -54 -8 -62 14 -61 24 -51 30 -34 26 -10 18 6Z"/>${d([th], '#f5cbad', 0)}${d(F, '#f5cbad', 0)}<path fill="#f3c6a7" d="M-19 8C-29 -14 -28 -42 -22 -52 -8 -58 14 -58 23 -49 28 -34 25 -10 17 8Z"/><path d="M-14 -22C-4 -30 8 -30 17 -24" stroke="#dc9f7c" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`
}
// الساعد من الكوع إلى المعصم؛ العضد مرسوم مع الجسم
const arm = (ex, ey, wx, wy, side, ha, open, point) => {
  const h = Math.atan2(wy - ey, wx - ex), cx = wx - Math.cos(h) * 8, cy = wy - Math.sin(h) * 8, n = (x) => x.toFixed(1), up = `M${n(ex + side * 4)} ${n(ey - 170)}L${ex} ${n(ey)}`, fo = `M${ex} ${n(ey)}L${n(cx)} ${n(cy)}`, g = side > 0 ? 1 : 2, c = side > 0 ? '#14736f' : '#0f6666'
  return hand(wx, wy, h * 180 / Math.PI + 90 + ha, open, side < 0, point) + `<g fill="none"><path d="${up}" stroke="url(#gA0)" stroke-width="94"/><path d="${fo}" stroke="#0a4c4e" stroke-width="94"/><circle cx="${ex}" cy="${n(ey)}" r="47" fill="#0a4c4e"/><path d="${up}" stroke="url(#gA${g})" stroke-width="88"/><circle cx="${ex}" cy="${n(ey)}" r="44" fill="${c}"/><path d="${fo}" stroke="${c}" stroke-width="88"/><path d="M${n(cx - Math.cos(h) * 3)} ${n(cy - Math.sin(h) * 3)}L${n(cx + Math.cos(h) * 13)} ${n(cy + Math.sin(h) * 13)}" stroke="#fff6e8" stroke-width="78"/></g>`
}
const $ = (r, i) => r.querySelector('#' + i)
/** s: open 0..1، wide -1..1 (دائري إلى عريض)، smile، blink، gx gy، brow، tilt، nx ny، R و L يدان {x,y,a,o,p} أو null */
export function pose(r, s) {
  const S = (i, k, v) => $(r, i).setAttribute(k, v), n = (x) => x.toFixed(2)
  const { open = 0, wide = 0, smile = .5, blink = 0, gx = 0, gy = 0, brow = 0, tilt = 0, nx = 0, ny = 0, br = 0, press = 0 } = s
  for (const [q, cx, m] of [['L', 348, 1], ['R', 452, -1]]) {
    const y = 384, sq = smile * 2.2, b = Math.min(1, blink), up = L(y - 21, y + 15, b), lo = y + 15 - sq * (1 - b), x0 = cx - 33 * m, x1 = cx + 28 * m, yo = y - 3, yi = y + 5
    const top = `M${x0} ${n(L(yo, y + 6, b))}C${cx - 18 * m} ${n(up - 3)} ${cx + 10 * m} ${n(up - 4)} ${x1} ${yi}`, e = `${top}C${cx + 14 * m} ${n(lo + 1)} ${cx - 14 * m} ${n(lo + 2)} ${x0} ${n(L(yo, y + 6, b))}Z`
    S('e' + q, 'd', e); S('w' + q, 'd', e); S('i' + q, 'transform', `translate(${n(cx + gx * 8)} ${n(y - 1 + gy * 6)})`)
    S('s' + q, 'd', `${top}L${x1} ${yi}C${cx + 10 * m} ${n(up + 4)} ${cx - 18 * m} ${n(up + 6)} ${x0} ${n(yo)}Z`)
    S('l' + q, 'd', `M${x0 - 11 * m} ${n(L(yo - 8, y + 8, b))}C${cx - 22 * m} ${n(up - 9)} ${cx + 10 * m} ${n(up - 9)} ${x1 + 2 * m} ${yi + 1}C${cx + 10 * m} ${n(up - 2)} ${cx - 16 * m} ${n(up - 1)} ${x0 - 1 * m} ${n(L(yo + 1, y + 9, b))}C${x0 - 5 * m} ${n(L(yo - 3, y + 9, b))} ${x0 - 8 * m} ${n(L(yo - 5, y + 9, b))} ${x0 - 11 * m} ${n(L(yo - 8, y + 8, b))}Z`)
    S('k' + q, 'd', `M${x0 - 2 * m} ${n(y - 19 + b * 7)}C${cx - 15 * m} ${n(y - 35 + b * 9)} ${cx + 8 * m} ${n(y - 35 + b * 9)} ${x1 - 3 * m} ${n(y - 15 + b * 4)}`); S('u' + q, 'd', `M${cx - 18 * m} ${n(lo + 7)}C${cx - 6 * m} ${n(lo + 10)} ${cx + 8 * m} ${n(lo + 9)} ${cx + 18 * m} ${n(lo + 4)}`)
    const w = 335 - brow * 9
    S('b' + q, 'd', `M${cx - 38 * m} ${n(w + 9)}C${cx - 24 * m} ${n(w - 9)} ${cx + 4 * m} ${n(w - 10)} ${cx + 31 * m} ${n(w + 3)}C${cx + 33 * m} ${n(w + 7)} ${cx + 31 * m} ${n(w + 11)} ${cx + 28 * m} ${n(w + 11)}C${cx + 4 * m} ${n(w - 1)} ${cx - 20 * m} ${n(w - 2)} ${cx - 38 * m} ${n(w + 9)}Z`)
  }
  const X = 400, Y = 494, W = L(L(37, 22, Math.max(0, -wide)), 45, Math.max(0, wide)) + smile * 7 * (1 + Math.min(0, wide)), O = open * 30, c = -smile * 10 * (1 + Math.min(0, wide) * .7), ul = L(10, 4.5, press), ll = L(13, 6, press) + Math.max(0, -wide) * 2, t = Y - O * .22, d = Y + O * .78
  const inU = `M${n(X - W + 5)} ${n(Y + c)}C${n(X - W * .5)} ${n(t + 1)} ${n(X - 8)} ${n(t)} ${X} ${n(t + 1.5)}C${n(X + 8)} ${n(t)} ${n(X + W * .5)} ${n(t + 1)} ${n(X + W - 5)} ${n(Y + c)}`, inD = `C${n(X + W * .52)} ${n(d + 5)} ${n(X - W * .52)} ${n(d + 5)} ${n(X - W + 5)} ${n(Y + c)}`
  S('mBg', 'd', inU + inD + 'Z'); S('mIn', 'd', inU + inD + 'Z')
  S('teeth', 'd', `M${n(X - W)} ${n(Y - 14)}H${n(X + W)}V${n(t + 3 + Math.min(9, O * .45))}C${n(X + W * .4)} ${n(t + 6 + Math.min(10, O * .5))} ${n(X - W * .4)} ${n(t + 6 + Math.min(10, O * .5))} ${n(X - W)} ${n(t + 3 + Math.min(9, O * .45))}Z`); S('tongue', 'd', `M${n(X - W * .6)} ${n(d + 10)}C${n(X - W * .4)} ${n(d - O * .32)} ${n(X + W * .4)} ${n(d - O * .32)} ${n(X + W * .6)} ${n(d + 10)}Z`)
  S('lipU', 'd', `M${n(X - W)} ${n(Y + c)}C${n(X - W * .55)} ${n(t - ul * .8)} ${n(X - 13)} ${n(t - ul - 3)} ${n(X - 7)} ${n(t - ul - 2)}C${n(X - 3)} ${n(t - ul)} ${n(X + 3)} ${n(t - ul)} ${n(X + 7)} ${n(t - ul - 2)}C${n(X + 13)} ${n(t - ul - 3)} ${n(X + W * .55)} ${n(t - ul * .8)} ${n(X + W)} ${n(Y + c)}L${n(X + W - 5)} ${n(Y + c)}C${n(X + W * .5)} ${n(t + 1)} ${n(X + 8)} ${n(t)} ${X} ${n(t + 1.5)}C${n(X - 8)} ${n(t)} ${n(X - W * .5)} ${n(t + 1)} ${n(X - W + 5)} ${n(Y + c)}Z`)
  S('lipD', 'd', `M${n(X - W)} ${n(Y + c)}C${n(X - W * .6)} ${n(d + ll + 6)} ${n(X + W * .6)} ${n(d + ll + 6)} ${n(X + W)} ${n(Y + c)}L${n(X + W - 5)} ${n(Y + c)}${inD}Z`)
  S('lipS', 'd', `M${n(X - 11)} ${n(d + ll * .55 + 3)}C${n(X - 4)} ${n(d + ll * .55 + 5)} ${n(X + 6)} ${n(d + ll * .55 + 5)} ${n(X + 12)} ${n(d + ll * .55 + 3)}`); S('mLn', 'd', open < .06 ? inU : ''); S('dim', 'd', `M${n(X - W - 5)} ${n(Y + c - 6)}C${n(X - W - 9)} ${n(Y + c - 1)} ${n(X - W - 7)} ${n(Y + c + 4)} ${n(X - W - 3)} ${n(Y + c + 5)}M${n(X + W + 5)} ${n(Y + c - 6)}C${n(X + W + 9)} ${n(Y + c - 1)} ${n(X + W + 7)} ${n(Y + c + 4)} ${n(X + W + 3)} ${n(Y + c + 5)}`); S('chin', 'd', `M${X - 14} ${n(d + 32)}C${X - 6} ${n(d + 35)} ${X + 6} ${n(d + 35)} ${X + 14} ${n(d + 32)}`)
  S('head', 'transform', `translate(${n(nx)} ${n(ny + 30)}) rotate(${n(tilt)} 400 560)`); S('feat', 'transform', `translate(${n(gx * 5 + nx * .25)} ${n(gy * 4 + ny * .3)})`); S('hairB', 'transform', `translate(${n(nx * .7)} ${n(ny * .7 + 30)}) rotate(${n(tilt * .6)} 400 560)`); S('body', 'transform', `translate(0 ${n(-br * 2.5)})`)
  const R = s.R, Q = s.L; $(r, 'armR').innerHTML = R ? arm(R.ex ?? 197, (R.ey ?? 960) - br * 2, R.x, R.y, 1, R.a ?? 0, R.o ?? 1, R.p ?? 0) : ''; $(r, 'armL').innerHTML = Q ? arm(Q.ex ?? 603, (Q.ey ?? 960) - br * 2, Q.x, Q.y, -1, Q.a ?? 0, Q.o ?? 1, Q.p ?? 0) : ''
}
