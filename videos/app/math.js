// Small formula language shared by the page and the Word export.
// {a|b} fraction, x_y or x_(..) index, x^y or x^(..) power, √(..) root, ^3√(..) cube root, ~(..) overline, a̅ overline of one letter
window.MATH = (() => {
  const inside = (s, i) => { let d = 0, j = i; do { if (s[j] === '(') d++; if (s[j] === ')') d--; j++; } while (d && j < s.length); return [s.slice(i + 1, j - 1), j]; };
  const parse = s => {
    s = s.replace(/\s*،\s*/g, ' ;  '); const out = []; let t = ''; // an Arabic comma would turn the line round
    const flush = () => { if (t) out.push({ t }); t = ''; };
    const base = () => { // the symbol that carries an index: the last letter or number typed, or the last node
      if (t) { const m = /([A-Za-zΑ-ωØ]|\d[\d.]*|\)|∣)$/.exec(t); const b = m ? m[0] : t.slice(-1); t = t.slice(0, -b.length); flush(); return [{ t: b }]; }
      return out.length ? [out.pop()] : [{ t: '' }];
    };
    for (let i = 0; i < s.length;) {
      const c = s[i];
      if (c === '{') {
        let d = 0, j = i, bar = -1; for (; j < s.length; j++) { if (s[j] === '{') d++; else if (s[j] === '}') { if (!--d) break; } else if (s[j] === '|' && d === 1) bar = j; }
        if (bar < 0 || j >= s.length) { t += c; i++; continue; } // not a fraction
        flush(); out.push({ f: [parse(s.slice(i + 1, bar)), parse(s.slice(bar + 1, j))] }); i = j + 1;
      } else if (c === '√' || s.startsWith('^3√', i)) {
        const k = c === '√' ? i + 1 : i + 3, [a, j] = inside(s, k); flush(); out.push({ r: parse(a), n: c === '√' ? '' : '3' }); i = j;
      } else if (c === '~') { const [a, j] = inside(s, i + 1); flush(); out.push({ o: parse(a) }); i = j; }
      else if (s[i + 1] === '\u0305') { flush(); out.push({ o: [{ t: c }] }); i += 2; }
      else if (c === '_' || c === '^') {
        let a, j = i + 1; if (s[j] === '(') [a, j] = inside(s, j); else a = s[j++];
        const b = base(), last = b[0]; // x_a^b keeps both on the same symbol
        if (last.b) { last[c === '_' ? 'sub' : 'sup'] = parse(a); out.push(last); } else out.push({ b, [c === '_' ? 'sub' : 'sup']: parse(a) }); i = j;
      } else { t += c; i++; }
    }
    flush(); return out;
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const AR = /[\u0600-\u06ff]/;
  const html = a => a.map(n => n.t !== undefined ? (AR.test(n.t) ? `<bdi dir="rtl">${esc(n.t)}</bdi>` : esc(n.t).replace(/ ([=≤≥+×÷·-]) /g, '\u00a0$1 ')) : n.f ? `<span class="fr"><span>${html(n.f[0])}</span><span>${html(n.f[1])}</span></span>` : n.r ? `<span class="rt">${n.n ? `<sup>${n.n}</sup>` : ''}√<span>${html(n.r)}</span></span>` : n.o ? `<span class="ov">${html(n.o)}</span>` : html(n.b) + (n.sub && n.sup ? `<span class="ss"><sup>${html(n.sup)}</sup><sub>${html(n.sub)}</sub></span>` : n.sub ? `<sub>${html(n.sub)}</sub>` : `<sup>${html(n.sup)}</sup>`)).join('');
  // Office Math: the same tree as native, editable Word equations
  const run = (t, bold) => `<m:r><m:rPr>${AR.test(t) || /^[+\-]$/.test(t) ? '<m:nor/>' : `<m:sty m:val="${bold ? 'b' : 'p'}"/>`}</m:rPr><w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"${AR.test(t) ? ' w:cs="Arial"' : ''}/>${bold ? '<w:b/>' : ''}${AR.test(t) ? '<w:rtl/>' : ''}</w:rPr><m:t xml:space="preserve">${esc(t)}</m:t></m:r>`;
  const omml = (a, b) => a.map(n => { const o = x => omml(x, b); return n.t !== undefined ? (n.t ? run(n.t, b) : '') : n.f ? `<m:f><m:num>${o(n.f[0])}</m:num><m:den>${o(n.f[1])}</m:den></m:f>` : n.r ? `<m:rad>${n.n ? '' : '<m:radPr><m:degHide m:val="1"/></m:radPr>'}<m:deg>${n.n ? run(n.n, b) : ''}</m:deg><m:e>${o(n.r)}</m:e></m:rad>` : n.o ? `<m:bar><m:barPr><m:pos m:val="top"/></m:barPr><m:e>${o(n.o)}</m:e></m:bar>` : n.sub && n.sup ? `<m:sSubSup><m:e>${o(n.b)}</m:e><m:sub>${o(n.sub)}</m:sub><m:sup>${o(n.sup)}</m:sup></m:sSubSup>` : n.sub ? `<m:sSub><m:e>${o(n.b)}</m:e><m:sub>${o(n.sub)}</m:sub></m:sSub>` : `<m:sSup><m:e>${o(n.b)}</m:e><m:sup>${o(n.sup)}</m:sup></m:sSup>`; }).join('');
  // Arabic text with Latin words, symbols and numbers inside: cut it into pieces that each have one direction
  const LTR = /[+\-±≤≥=({]{0,2}(?=[^\u0600-\u06ff]*[A-Za-z0-9Α-ω])[A-Za-z0-9Α-ωØ₀-₉⁰-⁹√∣](?:[^\u0600-\u06ff\n←→«»؟:.]|\.(?!\s)|:(?=\d))*/g;
  const cut = s => {
    const out = []; let k = 0;
    for (const m of s.matchAll(LTR)) {
      let a = m.index, w = /(^|\s)[A-Z]-\s*$/.test(m[0]) ? m[0].trimEnd() : m[0].replace(/([\s.,;:\-=·/]|\s[+×÷])+$/, '');
      const n = c => w.split(c).length - 1;
      while (n('(') < n(')') && w.endsWith(')')) w = w.slice(0, -1).trimEnd();
      while (n('(') > n(')')) { const i = w.lastIndexOf('('); if (i > 0) w = w.slice(0, i).trimEnd(); else { w = w.slice(1); a++; } }
      if (!w) continue; if (a > k) out.push([0, s.slice(k, a)]); out.push([1, w.length < 23 ? w.replace(/ /g, '\u00a0') : w]); k = a + w.length;
    }
    if (k < s.length) out.push([0, s.slice(k)]); return out;
  };
  // text → pieces: [kind, value], kind 0 Arabic, 1 left-to-right, 2 formula
  const pieces = s => String(s).split(/(\$[^$]*\$)/).flatMap(p => p[0] === '$' && p.length > 1 ? [[2, p.slice(1, -1)]] : p ? cut(p) : []);
  const text = s => pieces(s).map(([k, v]) => k === 2 ? `<span class="mt" dir="ltr">${html(parse(v))}</span>` : k ? v.includes('\u0305') || v.includes('~(') ? `<span class="mt" dir="ltr">${html(parse(v))}</span>` : `<bdi dir="ltr">${esc(v)}</bdi>` : esc(v)).join('');
  return { parse, html: s => html(parse(s)), omml: (s, b) => omml(parse(s), b), pieces, text, esc };
})();
