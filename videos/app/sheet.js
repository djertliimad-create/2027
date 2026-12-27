// Shows a document as sheets of paper: A4 pages with a frame and a foot when there is room, one long sheet on a phone.
// doc = {blocks, page}; page.kind: 'lesson' (three boxes on top, blue frame) | 'sum' (coloured title, two columns, landscape) | none (test papers)
window.SHEET = (() => {
  const { DOCS, MATH } = window, T = MATH.text, WIDTH = { lesson: 840, sum: 1160, plain: 840 };
  // a gear with ten teeth, for the titles of the summaries
  const GEAR = (() => { let d = ''; for (let i = 0; i < 10; i++) for (const [a, r] of [[-.21, 15.5], [-.12, 20], [.12, 20], [.21, 15.5]]) { const t = (i / 10) * 2 * Math.PI + a; d += `${d ? 'L' : 'M'}${(22 + r * Math.cos(t)).toFixed(1)} ${(22 + r * Math.sin(t)).toFixed(1)}`; } return `<svg viewBox="0 0 44 44" aria-hidden="true"><path d="${d}Z"/><circle cx="22" cy="22" r="9.5"/><circle cx="22" cy="22" r="4"/></svg>`; })();
  const rows = a => a.map(([k, v]) => `<div><b>${T(k)}:</b> ${T(v)}</div>`).join('');
  const headOf = p => p.kind === 'lesson' ? `<div class="tri"><div>${rows(p.top.r)}</div><div class="ti"><h2>${T(p.top.t)}</h2><bdi dir="ltr">${T(p.top.sub)}</bdi></div><div>${rows(p.top.l)}</div></div>` : p.kind === 'sum' ? `<div class="cap">${GEAR}<h2>${T(p.title)}</h2><bdi>${T(p.sub || '')}</bdi></div>` : '';
  const footOf = (p, n) => `<div class="foot"><span>${p.foot ? T(p.foot[0]) : ''}</span><b class="no">${n}</b><span>${p.foot ? T(p.foot[1]) : ''}</span></div>`;
  const leaf = (p, first, flow, tight) => { const e = document.createElement('section'); e.className = `leaf ${p.kind || 'plain'}${flow ? ' flow' : ''}${tight ? ' t' + tight : ''}`; e.innerHTML = `${first ? headOf(p) : ''}<div class="frame">${'<div class="col"></div>'.repeat(p.kind === 'sum' && !flow ? 2 : 1)}</div>${footOf(p, flow ? '' : '&nbsp;')}`; return e; }; // the foot has its height before the page is filled

  const over = c => c.scrollHeight > c.clientHeight + 1, title = e => e && (/^H\d$/.test(e.tagName) || e.classList.contains('q'));
  // the part of a list or of a table that still fits stays; the rest is given back for the next column
  const split = (e, col) => {
    const table = e.classList.contains('tw') ? e.firstElementChild : null, list = table ? table.tBodies[0] : /^[UO]L$/.test(e.tagName) ? e : null; if (!list) return null;
    const head = table && list.rows[0].cells[0].tagName === 'TH' ? 1 : 0, min = head + (table ? 2 : 1); if (list.children.length <= min) return null;
    const rest = []; while (over(col) && list.children.length > min) { rest.unshift(list.lastElementChild); list.lastElementChild.remove(); }
    if (over(col) || !rest.length) { list.append(...rest); return null; }
    const more = e.cloneNode(true), l = table ? more.firstElementChild.tBodies[0] : more; while (l.children.length > head) l.lastElementChild.remove(); if (e.tagName === 'OL') more.start = (e.start || 1) + e.children.length; l.append(...rest); return more;
  };
  const fill = (host, p, html, tight) => {
    const src = document.createElement('div'), all = []; src.innerHTML = html; let cols = [], k = 0;
    const next = () => { if (++k >= cols.length) { const e = leaf(p, !all.length, false, tight); host.append(e); all.push(e); cols = [...e.querySelectorAll('.col')]; k = 0; } return cols[k]; };
    let col = next(), todo = [...src.children];
    while (todo.length) {
      const e = todo.shift(); if (e.tagName === 'HR') { if (col.children.length || k) { k = cols.length; col = next(); } continue; }
      col.append(e); if (!over(col)) continue;
      const more = split(e, col); if (more) { col = next(); todo.unshift(more); continue; }
      if ([...col.children].slice(0, -1).every(title)) { all.at(-1).classList.add('tall'); col = todo.length ? next() : col; continue; }
      // a title goes with what follows it
      const move = [e]; e.remove(); while (col.children.length > 1 && title(col.lastElementChild)) { move.unshift(col.lastElementChild); col.lastElementChild.remove(); }
      col = next(); todo.unshift(...move);
    }
    // figures of the small print take back their full size where the page has room
    if (tight === 2) for (const e of all) { e.classList.add('big'); if ([...e.querySelectorAll('.col')].some(over)) e.classList.remove('big'); }
    all.forEach((e, i) => e.querySelector('.no').textContent = p.kind === 'sum' && all.length < 2 ? '' : `${p.kind === 'lesson' ? 'الوثيقة' : 'الصفحة'} ${i + 1} من ${all.length}`);
    // how much of the last page is used
    const last = cols[k]; return { n: all.length, used: k + (last.lastElementChild ? (last.lastElementChild.offsetTop + last.lastElementChild.offsetHeight - last.offsetTop) / last.clientHeight : 0) };
  };
  // when only a few lines are left for the last page, a slightly smaller print saves that page
  const pages = (host, p, html) => { const a = fill(host, p, html); if (!p.kind || a.n < 2 || a.used > .45) return; for (const t of [1, 2]) { host.replaceChildren(); if (fill(host, p, html, t).n < a.n) return; } host.replaceChildren(); fill(host, p, html); };
  // draws doc in host, and again when the width or the letters change
  const live = new WeakMap();
  const show = (host, doc, answers) => {
    const p = doc.page || {}, state = live.get(host) || {}, draw = () => { const wide = host.clientWidth >= WIDTH[p.kind || 'plain'], html = DOCS.html(doc.blocks, answers); state.wide = wide; host.replaceChildren(); if (wide) pages(host, p, html); else { const e = leaf(p, true, true); e.querySelector('.col').innerHTML = html; host.append(e); } };
    state.draw = draw; draw(); if (live.has(host)) return; live.set(host, state);
    const ro = new ResizeObserver(() => { if (!host.isConnected) return ro.disconnect(); if (host.clientWidth && host.clientWidth >= WIDTH[p.kind || 'plain'] !== state.wide) state.draw(); }); ro.observe(host);
    if (document.fonts.status !== 'loaded') document.fonts.ready.then(() => { if (host.isConnected && state.wide) state.draw(); });
  };
  // every page at once, without watching the width: for the PDF
  const lay = (host, doc, answers) => { host.replaceChildren(); pages(host, doc.page || {}, DOCS.html(doc.blocks, answers)); };
  return { show, lay };
})();
