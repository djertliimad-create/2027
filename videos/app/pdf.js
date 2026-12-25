// PDF export, made in the page: the same sheets as on the screen (sheet.js), drawn on a canvas at 240 dots per inch, one picture for each A4 page.
// build(doc, show, tell) -> Blob. doc as in word.js: {title, blocks, page} or {title, parts: [docs]}. tell(i, n) is called before every page.
window.PDF = (() => {
  const { SHEET } = window, K = 2.4, AR = /[\u0620-\u064a\u066e-\u06d3]/, clear = c => !c || c === 'transparent' || /[,/] ?0\)$/.test(c);
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error('picture')); i.src = src; });

  // a photo is read as data first: inside a protected frame a canvas that took it straight from the server could not be saved
  const photo = u => fetch(u).then(r => { if (!r.ok) throw Error('picture'); return r.blob(); }).then(b => load(URL.createObjectURL(b))).catch(() => load(u).then(i => { if (/^https?:/.test(new URL(u, location.href).protocol)) throw Error('picture'); return i; }));

  // the pictures of a sheet are loaded before drawing: photos, columns of pictures, drawings
  const pictures = async root => { const m = new Map(), wait = [], add = (k, p) => wait.push(p.then(i => m.set(k, i), () => { }));
    const file = new Map(), once = u => { if (!file.has(u)) file.set(u, photo(u)); return file.get(u); };
    for (const e of root.querySelectorAll('img')) add(e, once(e.currentSrc || e.src));
    for (const e of root.querySelectorAll('.still')) { const u = /url\("?(.*?)"?\)/.exec(getComputedStyle(e).backgroundImage); if (u) add(e, once(u[1])); }
    for (const e of root.querySelectorAll('svg')) { const r = e.getBoundingClientRect(), c = e.cloneNode(true), a = [e, ...e.querySelectorAll('*')]; [c, ...c.querySelectorAll('*')].forEach((x, i) => { const s = getComputedStyle(a[i]); for (const p of ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin']) x.setAttribute(p, s.getPropertyValue(p)); x.removeAttribute('class'); });
      c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', Math.ceil(r.width * K)); c.setAttribute('height', Math.ceil(r.height * K)); c.removeAttribute('style'); add(e, load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c)))); }
    await Promise.all(wait); return m; };

  const range = document.createRange(), side = ['Top', 'Right', 'Bottom', 'Left'];
  // one sheet on a canvas
  const paint = (leaf, pics) => {
    const R = leaf.getBoundingClientRect(), cv = document.createElement('canvas'), land = R.width > R.height, W = Math.round(R.width * K), H = Math.round(land ? W / Math.SQRT2 : W * Math.SQRT2), fit = Math.min(1, H / (R.height * K)); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.setTransform(K * fit, 0, 0, K * fit, (W - W * fit) / 2, 0); g.textBaseline = 'alphabetic';
    const at = r => [r.left - R.left, r.top - R.top, r.width, r.height], round = (x, y, w, h, q) => { g.beginPath(); if (q && g.roundRect) g.roundRect(x, y, w, h, Math.min(q, w / 2, h / 2)); else g.rect(x, y, w, h); };
    const line = (x1, y1, x2, y2, w, c, kind) => { g.save(); g.strokeStyle = c; g.lineWidth = w; if (kind === 'dotted') { g.lineCap = 'round'; g.setLineDash([.1, w * 2]); } if (kind === 'dashed') g.setLineDash([w * 3, w * 2.4]); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.restore(); };
    const font = s => { g.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; g.fillStyle = s.color; g.direction = s.direction; if ('letterSpacing' in g) g.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing; };
    // the line under a title: the nearest parent that draws one
    const under = e => { for (; e && e !== leaf; e = e.parentElement) { const s = getComputedStyle(e); if (s.textDecorationLine.includes('underline')) return s; if (s.display !== 'inline' && s.display !== 'inline-block') return null; } return null; };
    const text = n => { const s = n.data, p = n.parentElement, c = getComputedStyle(p), u = under(p), lines = new Map(); if (c.visibility === 'hidden') return; font(c); const up = g.measureText('ا').fontBoundingBoxAscent; g.textAlign = 'left';
      const put = (a, b) => { range.setStart(n, a); range.setEnd(n, b); const q = [...range.getClientRects()].filter(r => r.width > 0); if (!q.length) return; if (b - a > 1 && Math.max(...q.map(r => r.top)) - Math.min(...q.map(r => r.top)) > 4) { // a word cut at the end of a line
          let from = a, y = null; for (let i = a; i < b; i++) { range.setStart(n, i); range.setEnd(n, i + 1); const r = range.getClientRects()[0]; if (!r) continue; if (y !== null && Math.abs(r.top - y) > 4) { put(from, i); from = i; } y = r.top; } if (from > a) put(from, b); return; }
        const x = Math.min(...q.map(r => r.left)) - R.left, x2 = Math.max(...q.map(r => r.right)) - R.left, y = q[0].top - R.top + up; let t = s.slice(a, b);
        // a letter that goes on in the next piece of text keeps its joined form
        if (a === 0 && AR.test(t[0]) && joins(n, 'previousSibling')) t = '\u200d' + t; if (b === s.length && AR.test(t.at(-1)) && joins(n, 'nextSibling')) t += '\u200d';
        g.fillText(t, x, y); if (u) { const k = Math.round(y), l = lines.get(k) || [x, x2]; lines.set(k, [Math.min(l[0], x), Math.max(l[1], x2)]); } };
      for (const m of s.matchAll(/\S+/g)) put(m.index, m.index + m[0].length);
      for (const [y, [a, b]] of lines) { const w = parseFloat(u.textDecorationThickness) || 1.2, o = (parseFloat(u.textUnderlineOffset) || 3) + w / 2; line(a, y + o, b, y + o, w, u.textDecorationColor); } };
    const joins = (n, d) => { let e = n; while (e && !e[d]) { e = e.parentElement; if (!e || getComputedStyle(e).display !== 'inline') return false; } e = e?.[d]; const t = e?.nodeType === 3 ? e.data : e?.nodeType === 1 && getComputedStyle(e).display === 'inline' ? e.textContent : ''; return !!t && AR.test(d === 'nextSibling' ? t[0] : t.at(-1)); };
    const walk = e => {
      if (e.nodeType === 3) return text(e); if (e.nodeType !== 1) return; const s = getComputedStyle(e); if (s.display === 'none') return; const [x, y, w, h] = at(e.getBoundingClientRect()), rad = parseFloat(s.borderTopLeftRadius) || 0, cell = /^T[DH]$/.test(e.tagName);
      if (e !== leaf) {
        if (!clear(s.backgroundColor) && w && h) { g.fillStyle = s.backgroundColor; round(x, y, w, h, rad); g.fill(); }
        if (s.backgroundImage.startsWith('linear')) line(x + w / 2, y, x + w / 2, y + h, 1, '#9aa4b2'); // the line between two columns
        const pic = pics.get(e); if (pic && w && h) { g.save(); round(x, y, w, h, rad); g.clip(); if (e.classList.contains('still')) { const n = parseFloat(s.backgroundSize.split(' ')[1]) / 100 || 1, part = parseFloat(s.backgroundPosition.split(' ')[1]) / 100 || 0; g.drawImage(pic, x, y - (n - 1) * h * part, w, h * n); } else { const c = (e.tagName === 'IMG' && Math.max(w / pic.naturalWidth, h / pic.naturalHeight)) || 0; if (c) g.drawImage(pic, x + (w - pic.naturalWidth * c) / 2, y + (h - pic.naturalHeight * c) / 2, pic.naturalWidth * c, pic.naturalHeight * c); else g.drawImage(pic, x, y, w, h); } g.restore(); }
        const B = side.map(k => [parseFloat(s[`border${k}Width`]), s[`border${k}Style`], s[`border${k}Color`]]).map(b => b[1] === 'none' || b[1] === 'hidden' || clear(b[2]) ? null : b);
        if (rad && B.every(b => b?.[0])) { g.strokeStyle = B[0][2]; g.lineWidth = B[0][0]; round(x + B[0][0] / 2, y + B[0][0] / 2, w - B[0][0], h - B[0][0], rad); g.stroke(); }
        else { const o = i => cell ? 0 : B[i][0] / 2; if (B[0]?.[0]) line(x, y + o(0), x + w, y + o(0), ...B[0].map((v, i) => i === 1 ? B[0][2] : i === 2 ? B[0][1] : v)); if (B[1]?.[0]) line(x + w - o(1), y, x + w - o(1), y + h, B[1][0], B[1][2], B[1][1]); if (B[2]?.[0]) line(x, y + h - o(2), x + w, y + h - o(2), B[2][0], B[2][2], B[2][1]); if (B[3]?.[0]) line(x + o(3), y, x + o(3), y + h, B[3][0], B[3][2], B[3][1]); }
      }
      if (e.tagName === 'svg' || e.tagName === 'IMG') return;
      if (e.tagName === 'LI' && s.listStyleType !== 'none') { const ol = e.parentElement.tagName === 'OL', m = getComputedStyle(e, '::marker'); font(s); g.fillStyle = m.color || s.color; range.selectNodeContents(e); const r = range.getClientRects()[0], base = r ? r.top - R.top + (r.height - parseFloat(s.fontSize) * 1.2) / 2 + parseFloat(s.fontSize) * .95 : y + 18; if (ol) { g.textAlign = 'left'; g.fillText(`${(e.parentElement.start || 1) + [...e.parentElement.children].indexOf(e)}.`, x + w + 5, base); } else { g.beginPath(); g.arc(x + w + 9, base - parseFloat(s.fontSize) * .3, 2.6, 0, 7); g.fill(); } }
      for (const c of e.childNodes) walk(c);
    };
    walk(leaf); return cv; };

  // the file: a catalogue, the pages, one JPEG picture for each page
  const write = (pages, title) => { const enc = new TextEncoder(), out = [], off = []; let at = 0; const add = d => { const b = typeof d === 'string' ? enc.encode(d) : d; out.push(b); at += b.length; }, obj = (n, d) => { off[n] = at; add(`${n} 0 obj\n`); for (const x of [].concat(d)) add(x); add('\nendobj\n'); };
    add('%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n'); const hex = [...title].flatMap(c => { const k = c.codePointAt(0); return k > 65535 ? [] : [k.toString(16).padStart(4, '0')]; }).join('');
    obj(1, `<</Type/Catalog/Pages 2 0 R/Lang(ar)/ViewerPreferences<</Direction/R2L/DisplayDocTitle true>>>>`); obj(2, `<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_, i) => `${4 + i * 3} 0 R`).join(' ')}]>>`); obj(3, `<</Title<feff${hex}>/Creator(Mechanical engineering course)>>`);
    pages.forEach((p, i) => { const [w, h] = p.w > p.h ? [841.89, 595.28] : [595.28, 841.89], c = `q ${w} 0 0 ${h} 0 0 cm /P Do Q`, n = 4 + i * 3;
      obj(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</P ${n + 2} 0 R>>>>/Contents ${n + 1} 0 R>>`); obj(n + 1, `<</Length ${c.length}>>stream\n${c}\nendstream`); obj(n + 2, [`<</Type/XObject/Subtype/Image/Width ${p.w}/Height ${p.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.data.length}>>stream\n`, p.data, '\nendstream']); });
    const x = at; add(`xref\n0 ${off.length}\n0000000000 65535 f \n${off.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${off.length}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${x}\n%%EOF`); return new Blob(out, { type: 'application/pdf' }); };

  const build = async (doc, show, tell) => {
    const host = document.createElement('div'); host.className = 'book press'; host.setAttribute('aria-hidden', 'true'); host.inert = true; document.body.append(host); const pages = [];
    try {
      const parts = doc.parts || [doc]; await Promise.all(['500', '700', '900'].map(w => document.fonts.load(`${w} 16px Cairo`, 'هندسة ABC 12').catch(() => { })));
      for (const d of parts) { SHEET.lay(host, d, show); const pics = await pictures(host), L = [...host.children];
        for (const [i, e] of L.entries()) { tell?.(pages.length + 1, parts.length > 1 ? 0 : L.length); const c = paint(e, pics), b = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)); pages.push({ w: c.width, h: c.height, data: new Uint8Array(await b.arrayBuffer()) }); c.width = c.height = 0; if (i % 2) await new Promise(r => setTimeout(r)); } }
    } finally { host.remove(); }
    return write(pages, doc.title); };
  return { build };
})();
