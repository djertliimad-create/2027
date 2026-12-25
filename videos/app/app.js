// The app: entry choice (teacher or pupil), lessons, summaries, exercises, lesson preparation and test papers.
// index.html gives LESSONS and UNITS; the other files of this folder give the texts, the exercise bank, the drawings and the Word export.
{
  const { MATH, SUM, UNIT_SUM, PREP, BANK, DOCS, WORD, FIG, EXTRA, KEY, SHEET } = window;
  const $ = id => document.getElementById(id), esc = MATH.esc, T = MATH.text, ALL = LESSONS.concat(EXTRA), find = id => ALL.find(l => l[0] === id), name = id => find(id)?.[3] || '';
  const ORDER = UNITS.flatMap((_, u) => LESSONS.filter(l => l[1] === u)), FULL = UNITS.flatMap((_, u) => ALL.filter(l => l[1] === u)), HOME = [$('h').textContent, $('lead').textContent], v = $('player');
  const nb = (n, one, few, many) => n === 1 ? one : n === 2 ? few[0] : `${n} ${n > 10 ? many : few[1]}`;
  const seed = () => 1 + Math.floor(Math.random() * 99999), num = l => l[0] > 100 ? '' : l[0] + '. ';

  // what the app remembers on this device
  const TYPES = { td: ['سلسلة تطبيقات', 'سلسلة تطبيقات رقم 1', '', 4], quiz: ['فرض', 'الفرض رقم 1 للثلاثي الأول', '1 سا', 3], exam: ['اختبار', 'اختبار الثلاثي الأول في مادة هندسة ميكانيكية', '2 سا', 4], bac: ['بكالوريا تجريبية', 'بكالوريا تجريبية في مادة هندسة ميكانيكية', '4 سا و 30 د', 0] };
  const blank = () => ({ type: 'exam', title: TYPES.exam[1], dur: TYPES.exam[2], total: 20, lines: true, units: [0, 1], items: [], seed: seed() });
  const S = { role: '', head: { school: '', teacher: '', year: '', group: '', date: '' }, prep: {}, exam: blank(), saved: [], draft: {} };
  const take = o => { if (!o || typeof o !== 'object') return; Object.assign(S, o); S.exam = { ...blank(), ...o.exam }; for (const x of [S.exam, ...S.saved]) x.items = x.items.filter(i => i.own || DOCS.byId(i.id)); };
  try { take(JSON.parse(localStorage.getItem('gm-app') || '{}')); } catch { }
  const held = S.role === 'teacher'; if (held) S.role = ''; // a teacher comes back in only after the check in start()
  const keep = () => { try { localStorage.setItem('gm-app', JSON.stringify(S)); } catch { } };

  // saving a file: through the host page, or straight from the browser when the page is opened from a folder
  let dl = null, local = !window.claude; const ready = (async () => { try { dl = await window.claude?.use?.('downloads') || null; } catch { } })();
  const canSave = () => dl || local;
  const save = async (filename, data) => { if (dl) return dl.save({ filename, data }); const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); };
  const run = async (b, note, work, done) => { const l = b.textContent; b.disabled = true; note.textContent = 'جاري التحضير...'; try { await work(); note.textContent = done; } catch (e) { note.textContent = e?.code === 'declined' ? '' : e?.code === 'rate_limited' ? 'طلبات كثيرة متتالية. انتظر قليلا ثم حاول مرة أخرى.' : 'لم يتم الحفظ. حاول مرة أخرى بعد قليل.'; } b.disabled = false; b.textContent = l; };
  const word = (b, note, doc, show, file) => run(b, note, async () => { const d = doc(); await save(file + '.docx', await WORD.build(d, show)); }, 'تم حفظ ملف Word.');

  const go = h => { if (location.hash === '#' + h) show(); else location.hash = h; };
  const top = (t, p) => { $('h').textContent = t; $('lead').textContent = p || ''; $('h').hidden = $('lead').hidden = false; };
  const colour = u => document.documentElement.style.setProperty('--u', u == null ? '#1b4fa8' : UNITS[u][1]);
  const chips = (base, on) => `<nav class="chips" aria-label="المحاور">${UNITS.map(([n, c], u) => `<a href="#${base}-${u}" style="--c:${c}"${u === on ? ' aria-current="true"' : ''}>${n}</a>`).join('')}</nav>`;
  const exLink = e => `<li><a href="#do-${e.id}">${esc(e.title)}<small>${esc(e.l.slice(0, 3).map(name).join('، '))}</small></a></li>`;

  // ---- lessons
  const home = () => { top(...HOME); $('view').innerHTML = `<div class="find"><input id="q" type="search" placeholder="ابحث عن درس" aria-label="ابحث عن درس بالعربية أو بالفرنسية">${chips('u')}</div><p id="none" hidden>لا يوجد درس بهذا الاسم.</p><div id="list">${UNITS.map(([n, c], u) => { const L = LESSONS.filter(l => l[1] === u), X = EXTRA.filter(l => l[1] === u); return `<section id="s-${u}" style="--c:${c}"><h2>${n} <span>${L.length} ${L.length > 10 ? 'درسا' : 'دروس'}</span></h2><div class="grid">${L.map(l => card(l, 'v')).join('')}</div>${X.length ? `<div class="extra"><h3>دروس بدون فيديو</h3><ul class="list">${X.map(l => `<li data-id="${l[0]}"><a href="#v-${l[0]}">${esc(l[3])}<small><bdi>${esc(l[4])}</bdi></small></a></li>`).join('')}</ul></div>` : ''}</section>`; }).join('')}</div>`;
    const plain = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0655]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي'), text = new Map(ALL.map(l => [l[0], plain([l[0], l[3], l[4], ...l[6], SUM[l[0]].d, ...SUM[l[0]].p].join(' '))]));
    $('q').oninput = () => { const w = plain($('q').value).split(/\s+/).filter(Boolean); let any = false; document.querySelectorAll('#list section').forEach(s => { let n = 0; s.querySelectorAll('[data-id]').forEach(a => { a.hidden = !w.every(q => text.get(+a.dataset.id).includes(q)); if (!a.hidden) n++; }); s.querySelectorAll('.extra').forEach(x => x.hidden = ![...x.querySelectorAll('li')].some(a => !a.hidden)); s.hidden = !n; any ||= n > 0; }); $('none').hidden = any; };
  };

  // one lesson has four pages: the written sheet, the summary sheet, the video, the exercises
  const PARTS = [['v', 'الدرس'], ['note', 'الملخص'], ['film', 'الفيديو'], ['task', 'التمارين']], unit = l => UNITS[l[1]][0], info = l => DOCS.lessonInfo(l);
  const parts = (l, on) => { $('parts').hidden = !l; $('parts').innerHTML = !l ? '' : [...PARTS.filter(([k]) => k !== 'film' || l[2]), ...(S.role === 'teacher' ? [['prep', 'تحضير الدرس']] : [])].map(([k, n]) => `<a href="#${k}-${l[0]}"${k === on ? ' aria-current="page"' : ''}>${n}</a>`).join(''); };
  const lessonTop = (l, k) => { colour(l[1]); top(num(l) + l[3], unit(l)); parts(l, k); };
  const paper = (l, k) => { lessonTop(l, k); const i = FULL.indexOf(l), to = (d, t) => FULL[i + d] ? `<a class="btn" href="#${k}-${FULL[i + d][0]}">${t}: ${esc(FULL[i + d][3])}</a>` : '', doc = () => k === 'v' ? DOCS.read(info(l), { ...S.head, unit: unit(l) }) : DOCS.summaryDoc(info(l), unit(l), name);
    $('view').innerHTML = `<div id="pv" class="book"></div>${canSave() ? `<div class="row ends"><button id="w">تحميل ${k === 'v' ? 'الدرس' : 'الملخص'} Word</button></div>` : ''}<p class="note mid" id="note" role="status"></p><nav class="row ends" aria-label="الدروس المجاورة">${to(-1, 'السابق')}${to(1, 'التالي')}</nav>`; SHEET.show($('pv'), doc(), true);
    if ($('w')) $('w').onclick = () => word($('w'), $('note'), doc, true, `${k === 'v' ? 'lesson' : 'summary'}-${l[0]}`); };
  const tasks = l => { lessonTop(l, 'task'); $('view').innerHTML = `<div class="view"><h2>تمارين الدرس</h2><ul class="list">${DOCS.forLesson(l[0]).map(exLink).join('')}</ul></div>`; };
  const card = (l, k) => `<a href="#${k}-${l[0]}" data-id="${l[0]}"><img src="posters/${l[2]}.jpg" alt="" loading="lazy" width="520" height="384"><b>${l[0]}. ${esc(l[3])}</b><small><bdi>${esc(l[4])}</bdi><bdi>${l[5]}</bdi></small></a>`;
  let cur = null;
  const film = l => { lessonTop(l, 'film'); $('stage').hidden = false;
    if (cur !== l) { cur = l; v.poster = `posters/${l[2]}-title.jpg`; v.src = `${l[2]}.mp4`; $('msg').textContent = ''; }
    $('f').textContent = l[4]; $('k').replaceChildren(...l[6].map(p => { const e = document.createElement('li'); e.textContent = p; return e; }));
    const i = ORDER.indexOf(l); $('prev').disabled = i === 0; $('next').disabled = i === ORDER.length - 1; $('save').hidden = !canSave();
    $('view').innerHTML = `<div class="view"><h2>فيديوهات محور ${unit(l)}</h2><div class="grid">${ORDER.filter(x => x[1] === l[1] && x !== l).map(x => card(x, 'film')).join('')}</div></div>`; };
  const step = d => { const l = ORDER[ORDER.indexOf(cur) + d]; if (l) { go('film-' + l[0]); v.play().catch(() => { }); } };
  $('next').onclick = () => step(1); $('prev').onclick = () => step(-1);
  $('save').onclick = () => { const l = cur; run($('save'), $('msg'), async () => { const r = await fetch(`${l[2]}.mp4`); if (!r.ok) throw 0; await save(`${l[2]}.mp4`, await r.blob()); }, 'تم حفظ الفيديو.'); };

  // ---- summaries of the five units: a sheet with the contents, the method and the questions, then one sheet for each lesson
  const sums = u => { colour(u); top('الملخصات', 'اختر المحور، ثم اضغط على عنوان الدرس في الورقة لفتح ملخصه.'); const n = UNITS[u][0], L = FULL.filter(l => l[1] === u), doc = DOCS.unitDoc(u, n, UNIT_SUM[u], L.map((l, i) => [i + 1, l[3], 'note-' + l[0]]), name);
    $('view').innerHTML = `${chips('sum', u)}<div class="row ends" style="margin-top:22px"><button id="w">تحميل كل ملخصات المحور Word</button></div><p class="note mid" id="note" role="status"></p><div id="pv" class="book"></div>`; SHEET.show($('pv'), doc, true);
    $('w').hidden = !canSave(); $('w').onclick = () => word($('w'), $('note'), () => ({ title: doc.title, parts: [doc, ...L.map(l => DOCS.summaryDoc(info(l), n, name))] }), true, `summary-unit-${u + 1}`); };

  // ---- exercises
  const teacher = () => S.role === 'teacher';
  const bank = u => { colour(u); top(teacher() ? 'التطبيقات' : 'التمارين', teacher() ? 'اختر تمرينا: الأرقام تتغير بضغطة، والتصحيح يحسب معها. أضفه إلى سلسلة أو فرض أو اختبار.' : 'اختر تمرينا، حله على ورقة، ثم أظهر التصحيح. اطلب أرقاما جديدة لتتدرب أكثر.');
    const E = BANK.filter(e => e.u === u), L = ALL.filter(l => l[1] === u && E.some(e => e.l.includes(l[0])));
    $('view').innerHTML = `${chips('ex', u)}<div class="view" style="margin-top:26px"><h2>${UNITS[u][0]}: ${nb(E.length, 'تمرين واحد', ['تمرينان', 'تمارين'], 'تمرينا')}</h2><label style="max-width:460px;margin-bottom:10px">الدرس<select id="l"><option value="">كل دروس المحور</option>${L.map(l => `<option value="${l[0]}">${num(l)}${esc(l[3])}</option>`).join('')}</select></label><ul class="list" id="el"></ul></div>`;
    const fill = () => { const i = +$('l').value; $('el').innerHTML = (i ? DOCS.forLesson(i) : E).map(exLink).join(''); }; $('l').onchange = fill; fill(); };
  const seeds = {}; let open = '';
  const exercise = id => { const e = DOCS.byId(id); colour(e.u); if (open !== id) { open = id; seeds.show = false; } seeds[id] ||= seed(); const s = seeds[id], doc = () => ({ title: e.title, blocks: [{ h: 0, x: e.title }, ...DOCS.exercise(id, s)] }); top(e.title, UNITS[e.u][0]);
    $('view').innerHTML = `<div class="row"><button id="n" class="main">أرقام جديدة</button><button id="a" aria-pressed="${!!seeds.show}">${seeds.show ? 'إخفاء التصحيح' : 'إظهار التصحيح'}</button>${teacher() ? `<button id="add">إضافة إلى الموضوع</button>` : ''}${canSave() ? `<button id="ws">Word: وثيقة التلميذ</button>${teacher() ? '<button id="wt">Word: التصحيح</button>' : ''}` : ''}<a class="btn" href="#ex-${e.u}">كل التمارين</a></div><p class="note" id="note" role="status"></p><article class="paper">${DOCS.html(DOCS.exercise(id, s), !!seeds.show)}</article>`;
    $('n').onclick = () => { seeds[id] = seed(); exercise(id); $('n').focus(); }; $('a').onclick = () => { seeds.show = !seeds.show; exercise(id); $('a').focus(); };
    if ($('add')) $('add').onclick = () => { const x = S.exam; if (x.type === 'bac') Object.assign(x, { type: 'td', title: TYPES.td[1], dur: '' }); x.items.push({ id, seed: s, pts: 4 }); keep(); $('note').innerHTML = `أضيف التمرين إلى «${esc(x.title)}». <a href="#exam">فتح الموضوع</a>`; };
    if ($('ws')) $('ws').onclick = () => word($('ws'), $('note'), doc, false, `exercise-${id}`); if ($('wt')) $('wt').onclick = () => word($('wt'), $('note'), doc, true, `exercise-${id}-correction`); };

  // ---- preparing a lesson
  const headForm = () => `<details${Object.values(S.head).some(Boolean) ? '' : ' open'}><summary>رأس الوثيقة</summary><div class="two">${[['school', 'المؤسسة'], ['teacher', 'الأستاذ'], ['year', 'السنة الدراسية'], ['group', 'القسم'], ['date', 'التاريخ']].map(([k, n]) => `<label>${n}<input data-h="${k}" value="${esc(S.head[k])}" autocomplete="off"></label>`).join('')}</div></details>`;
  const headOn = again => $('view').querySelectorAll('[data-h]').forEach(i => i.oninput = () => { S.head[i.dataset.h] = i.value; keep(); again(); });
  const tabs = (a, b, on) => `<div class="seg" id="tabs"><button data-t="0" aria-pressed="${!on}">${a}</button><button data-t="1" aria-pressed="${!!on}">${b}</button></div>`;
  let side = 0;
  const sheet = (doc, labels, file) => { const w = $('sheet'), draw = () => SHEET.show($('pv'), doc(), !!side); w.innerHTML = `${tabs(...labels, side)}${canSave() ? `<div class="row" style="margin-top:12px"><button class="main" id="ws">Word: ${labels[0]}</button><button class="main" id="wt">Word: ${labels[1]}</button></div>` : ''}<p class="note" id="note" role="status"></p><div class="book" id="pv"></div>`;
    $('tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; side = +b.dataset.t; $('tabs').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); }; if ($('ws')) { $('ws').onclick = () => word($('ws'), $('note'), doc, false, file() + '-student'); $('wt').onclick = () => word($('wt'), $('note'), doc, true, file() + '-teacher'); } draw(); return draw; };
  const preps = u => { colour(u); top('تحضير الدروس', 'اختر الدرس. تحصل على وثيقة التلميذ بفراغات، ووثيقة الأستاذ مع بطاقة الدرس وسير الحصة والتصحيح.'); $('view').innerHTML = `${chips('prepu', u)}<div class="view" style="margin-top:26px"><h2>${UNITS[u][0]}</h2><ul class="list">${ALL.filter(l => l[1] === u).map(l => `<li><a href="#prep-${l[0]}">${num(l)}${esc(l[3])}<small>الهدف: ${T(PREP[l[0]][0])}</small></a></li>`).join('')}</ul></div>`; };
  const prep = l => { lessonTop(l, 'prep'); const o = S.prep[l[0]] ||= { min: 60, ex: DOCS.forLesson(l[0])[0]?.id || '', seed: seed(), note: '' }, X = DOCS.forLesson(l[0]);
    $('view').innerHTML = `<div class="work"><div class="set"><label>مدة الحصة<select id="min">${[60, 90, 120].map(m => `<option value="${m}"${m === o.min ? ' selected' : ''}>${m} دقيقة</option>`).join('')}</select></label><label>تمرين الوثيقة<select id="px"><option value="">بدون تمرين</option>${X.map(e => `<option value="${e.id}"${e.id === o.ex ? ' selected' : ''}>${esc(e.title)}</option>`).join('')}</select></label><button id="n">أرقام جديدة للتمرين</button><label>ملاحظة خاصة بالحصة<textarea id="nt" placeholder="تظهر في وثيقة الأستاذ فقط">${esc(o.note)}</textarea></label>${headForm()}<div class="row"><a class="btn" href="#prepu-${l[1]}">درس آخر</a></div></div><div id="sheet"></div></div>`;
    const doc = () => DOCS.lesson(info(l), { ...S.head, ...o, unit: unit(l) }, name), draw = sheet(doc, ['وثيقة التلميذ', 'وثيقة الأستاذ'], () => `lesson-${l[0]}`), up = () => { keep(); draw(); };
    $('min').onchange = () => { o.min = +$('min').value; up(); }; $('px').onchange = () => { o.ex = $('px').value; $('n').disabled = !o.ex; up(); }; $('n').disabled = !o.ex; $('n').onclick = () => { o.seed = seed(); up(); }; $('nt').oninput = () => { o.note = $('nt').value.trim(); up(); }; headOn(draw); };

  // ---- tests and exercise sheets
  const sumP = x => x.items.reduce((s, i) => s + i.pts, 0), least = i => i.own ? .25 : DOCS.make(i.id, i.seed).q.length * .25;
  const share = x => { if (!x.items.length) return; const w = x.items.map(i => i.own ? 2 : DOCS.make(i.id, i.seed).q.reduce((s, q) => s + q.p, 0)); DOCS.spread(w, x.total / 2).forEach((p, k) => x.items[k].pts = Math.max(p * 2, least(x.items[k]))); };
  const other = (x, u, not) => { const E = BANK.filter(e => e.u === u && !e.w && !x.items.some(i => i.id === e.id) && !not.includes(e.id)); return E[Math.floor(Math.random() * E.length)]; };
  const propose = x => { x.items = []; const U = x.units.length ? x.units : [0, 1, 2, 3, 4], n = Math.max(TYPES[x.type][3], U.length); for (let k = 0; k < n; k++) { const u = U[k % U.length], th = x.items.some(i => i.id.startsWith('th')), e = other(x, u, th ? ['th0', 'th1', 'th2', 'th3', 'th4'] : []) || other(x, u, []); if (e) x.items.push({ id: e.id, seed: seed(), pts: 4 }); } x.items.sort((a, b) => DOCS.byId(a.id).u - DOCS.byId(b.id).u); share(x); };
  const exam = () => { colour(); const x = S.exam, isBac = x.type === 'bac', marks = x.type !== 'td'; top('المواضيع والاختبارات', 'اختر النوع والمحاور، ثم اطلب اقتراحا أو أضف التمارين واحدا واحدا. التصحيح وسلم التنقيط جاهزان مع الموضوع.');
    $('view').innerHTML = `<div class="work"><div class="set"><h3>نوع الوثيقة</h3><div class="seg" id="ty">${Object.entries(TYPES).map(([k, t]) => `<button data-k="${k}" aria-pressed="${k === x.type}">${t[0]}</button>`).join('')}</div><label>العنوان<input id="ti" value="${esc(x.title)}"></label>${marks ? `<div class="two"><label>المدة<input id="du" value="${esc(x.dur)}"></label>${isBac ? '' : `<label>العلامة الكاملة<input id="to" type="number" min="5" max="40" step="1" inputmode="numeric" value="${x.total}"></label>`}</div>` : ''}
      ${isBac ? '<p>موضوع كامل في 32 سؤالا تقريبا: الملف التقني، الرسم التجميعي، ملف الموارد، ملف الأجوبة. دراسة الإنشاء 14 نقطة، ودراسة التحضير 6 نقاط.</p><button id="nb" class="main">موضوع جديد</button>' : `<h3>المحاور</h3><div>${UNITS.map(([n], u) => `<label class="in-row"><input type="checkbox" data-u="${u}"${x.units.includes(u) ? ' checked' : ''}>${n}</label>`).join('')}</div><button id="auto" class="main">اقتراح تلقائي</button><h3>التمارين</h3><ol class="items" id="it"></ol><p class="total" id="tt"></p><button id="fix" hidden>اضبط المجموع على العلامة الكاملة</button><label>إضافة من البنك<select id="ad"><option value="">اختر تمرينا</option>${UNITS.map(([n], u) => `<optgroup label="${n}">${BANK.filter(e => e.u === u).map(e => `<option value="${e.id}">${esc(e.title)}</option>`).join('')}</optgroup>`).join('')}</select></label><details${Object.values(S.draft).some(Boolean) ? ' open' : ''}><summary>إضافة تمرين من عندي</summary><div class="set"><label>عنوان التمرين<input id="ot" value="${esc(S.draft.ot || '')}"></label><label>النص والأسئلة<textarea id="oq">${esc(S.draft.oq || '')}</textarea></label><label>التصحيح<textarea id="oa">${esc(S.draft.oa || '')}</textarea></label><button id="oo">إضافة التمرين</button></div></details><label class="in-row"><input type="checkbox" id="li"${x.lines ? ' checked' : ''}>فراغات للإجابة على الورقة</label>`}
      ${headForm()}<h3>المواضيع المحفوظة</h3><button id="sv">حفظ هذا الموضوع</button><ul class="items" id="sl"></ul></div><div id="sheet"></div></div>`;
    const doc = () => { const m = { ...S.head, ...x }; return isBac ? DOCS.bacPaper(m) : DOCS.paper(m); }, draw = sheet(doc, [marks ? 'الموضوع' : 'وثيقة التلميذ', marks ? 'التصحيح وسلم التنقيط' : 'وثيقة الأستاذ'], () => ({ td: 'exercises', quiz: 'test', exam: 'exam', bac: 'bac' })[x.type]), up = () => { keep(); draw(); }, all = () => { keep(); exam(); };
    $('ty').onclick = e => { const k = e.target.dataset.k; if (!k || k === x.type) return; Object.assign(x, { type: k, title: TYPES[k][1], dur: TYPES[k][2] }); if (k !== 'td' && k !== 'bac') share(x); all(); }; $('ti').oninput = () => { x.title = $('ti').value; up(); }; if ($('du')) $('du').oninput = () => { x.dur = $('du').value; up(); };
    if (isBac) $('nb').onclick = () => { x.seed = seed(); up(); }; else {
      const total = () => { const s = sumP(x), ok = Math.abs(s - x.total) < 1e-9; $('tt').textContent = !marks ? '' : x.items.length ? `المجموع: ${s} من ${x.total}` : 'لا يوجد أي تمرين. اطلب اقتراحا تلقائيا أو أضف من البنك.'; $('fix').hidden = !marks || ok || !x.items.length; };
      const list = () => { $('it').innerHTML = x.items.map((i, k) => { const e = i.own ? null : DOCS.byId(i.id), t = i.own ? i.title || 'تمرين من عندي' : e.title; return `<li style="--c:${e ? UNITS[e.u][1] : '#5b6472'}"><b>${k + 1}. ${esc(t)}</b><div class="row">${marks ? `<label>النقاط<input type="number" data-p="${k}" min="${least(i)}" max="20" step="0.25" inputmode="decimal" value="${i.pts}" aria-label="نقاط التمرين ${k + 1}"></label>` : ''}${e ? `<button data-a="new" data-i="${k}">أرقام جديدة</button><button data-a="swap" data-i="${k}">استبدال</button>` : ''}<button data-a="up" data-i="${k}"${k ? '' : ' disabled'}>تقديم</button><button data-a="del" data-i="${k}">حذف</button></div></li>`; }).join(''); total(); }; list();
      $('it').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = +b.dataset.i, i = x.items[k]; if (b.dataset.a === 'new') i.seed = seed(); else if (b.dataset.a === 'swap') { const u = DOCS.byId(i.id).u, n = other(x, u, []); if (n) { x.items[k] = { id: n.id, seed: seed(), pts: 0 }; x.items[k].pts = Math.max(i.pts, least(x.items[k])); } } else if (b.dataset.a === 'up') x.items.splice(k - 1, 2, i, x.items[k - 1]); else x.items.splice(k, 1); list(); up(); };
      $('it').oninput = e => { const k = e.target.dataset.p; if (k == null) return; const p = Math.round(+e.target.value * 4) / 4, i = x.items[k]; if (p >= least(i)) { i.pts = p; total(); up(); } }; $('it').onchange = e => { const k = e.target.dataset.p; if (k != null) e.target.value = x.items[k].pts; };
      if ($('to')) $('to').onchange = () => { x.total = Math.min(40, Math.max(5, Math.round(+$('to').value) || 20)); $('to').value = x.total; share(x); list(); up(); };
      $('view').querySelectorAll('[data-u]').forEach(c => c.onchange = () => { x.units = [...$('view').querySelectorAll('[data-u]:checked')].map(c => +c.dataset.u); keep(); }); $('auto').onclick = () => { propose(x); list(); up(); }; $('fix').onclick = () => { share(x); list(); up(); };
      $('ad').onchange = () => { const id = $('ad').value; if (!id) return; const i = { id, seed: seed(), pts: 0 }; i.pts = Math.max(3, least(i)); x.items.push(i); $('ad').value = ''; list(); up(); };
      $('oo').onclick = () => { if (!$('oq').value.trim()) { $('oq').focus(); return; } x.items.push({ own: 1, title: $('ot').value.trim(), t: $('oq').value, a: $('oa').value, pts: 3 }); $('ot').value = $('oq').value = $('oa').value = ''; S.draft = {}; list(); up(); }; for (const f of ['ot', 'oq', 'oa']) $(f).oninput = () => { S.draft[f] = $(f).value; keep(); }; $('li').onchange = () => { x.lines = $('li').checked; up(); }; }
    let gone = null; const saved = () => { $('sl').innerHTML = S.saved.map((s, k) => `<li><b>${esc(s.title)}</b><div class="row"><button data-o="${k}">فتح</button><button data-d="${k}">حذف</button></div></li>`).join('') + (gone ? '<li><div class="row"><button data-r="1">تراجع عن الحذف</button></div></li>' : ''); }; saved();
    $('sv').onclick = () => { S.saved.unshift(JSON.parse(JSON.stringify(x))); gone = null; keep(); saved(); }; $('sl').onclick = e => { const d = e.target.dataset; if (d.o) { S.exam = JSON.parse(JSON.stringify(S.saved[d.o])); all(); scrollTo(0, 0); } else if (d.d) { gone = [+d.d, S.saved.splice(+d.d, 1)[0]]; keep(); saved(); } else if (d.r) { S.saved.splice(gone[0], 0, gone[1]); gone = null; keep(); saved(); } }; headOn(draw); };

  // ---- entry and pages
  const MENU = { teacher: [['home', 'الدروس', /^(|home|u-\d|(v|note|film|task)-\d+)$/], ['prepu-0', 'تحضير الدروس', /^prep/], ['ex-0', 'التطبيقات', /^(ex|do)-/], ['exam', 'المواضيع والاختبارات', /^exam$/], ['sum-0', 'الملخصات', /^sum/]], pupil: [['home', 'الدروس', /^(|home|u-\d|(v|note|film|task)-\d+)$/], ['sum-0', 'الملخصات', /^sum/], ['ex-0', 'التمارين', /^(ex|do)-/]] };
  const enter = () => { $('enter').hidden = false; $('app').hidden = true; v.pause(); if (!$('asm').innerHTML) $('asm').innerHTML = $('asm2').innerHTML = FIG.assembly(); };
  const choose = r => { S.role = r; keep(); $('enter').hidden = true; show(); scrollTo(0, 0); };
  const form = on => { $('pick').hidden = on; $('login').hidden = !on; $('lpass').value = $('lmsg').textContent = ''; if (on) { $('lname').value = S.head.teacher; $('lpass').focus(); } };
  $('pupil').onclick = () => choose('pupil'); $('teacher').onclick = () => form(true); $('lback').onclick = () => { form(false); $('teacher').focus(); }; $('role').onclick = () => { S.role = ''; keep(); forget(); form(false); enter(); scrollTo(0, 0); };

  // the teacher's sign-in: the password gives a token, and key.js holds the fingerprint of the right token.
  // The token, not the password, is remembered: for this tab, or on this device if the teacher asks for it.
  const bytes = s => new TextEncoder().encode(s), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  const clean = s => s.normalize('NFKC').replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[\s\-–_]/g, '').toLowerCase();
  const token = async p => hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(KEY.salt), iterations: KEY.rounds }, await crypto.subtle.importKey('raw', bytes(clean(p)), 'PBKDF2', false, ['deriveBits']), 256));
  const right = async t => !!t && hex(await crypto.subtle.digest('SHA-256', bytes(t))) === KEY.hash;
  const stores = () => ['sessionStorage', 'localStorage'].flatMap(n => { try { return [window[n]]; } catch { return []; } });
  const forget = () => stores().forEach(s => { try { s.removeItem('gm-key'); } catch { } });
  const known = async () => { for (const s of stores()) try { if (await right(s.getItem('gm-key'))) return true; } catch { } return false; };
  $('lshow').onclick = () => { const on = $('lpass').type === 'password'; $('lpass').type = on ? 'text' : 'password'; $('lshow').textContent = on ? 'إخفاء' : 'إظهار'; $('lshow').setAttribute('aria-pressed', on); };
  $('login').onsubmit = async e => { e.preventDefault(); if ($('lgo').disabled) return; $('lgo').disabled = true; $('lgo').textContent = 'جاري التحقق...'; $('lmsg').textContent = '';
    try { const t = await token($('lpass').value); if (await right(t)) { try { ($('lkeep').checked ? localStorage : sessionStorage).setItem('gm-key', t); } catch { } S.head.teacher = $('lname').value.trim(); form(false); choose('teacher'); } else { $('lmsg').textContent = 'كلمة السر غير صحيحة. تأكد منها ثم حاول مرة أخرى.'; $('lpass').select(); } }
    catch { $('lmsg').textContent = 'هذا المتصفح لا يستطيع التحقق من كلمة السر. حدّث المتصفح أو استعمل متصفحا آخر.'; }
    $('lgo').disabled = false; $('lgo').textContent = 'دخول'; };
  let last = null;
  const show = () => { if (!S.role) return enter(); $('enter').hidden = true; $('app').hidden = false; const h = decodeURIComponent(location.hash.slice(1)), m = /^([a-z]+)(?:-(.+))?$/.exec(h) || [], k = m[1] || 'home', a = m[2], n = +a, u = UNITS[n] ? n : 0, t = teacher();
    $('menu').innerHTML = MENU[t ? 'teacher' : 'pupil'].map(([p, x, r]) => `<a href="#${p}"${r.test(h) ? ' aria-current="page"' : ''}>${x}</a>`).join(''); $('role').textContent = t ? 'تسجيل الخروج' : 'تلميذ: تغيير';
    if (k !== 'film') { $('stage').hidden = true; v.pause(); } parts();
    const l = find(n);
    if (l && (k === 'v' || k === 'note' || k === 'film' && !l[2])) paper(l, k === 'note' ? k : 'v'); else if (l && k === 'film') film(l); else if (l && k === 'task') tasks(l); else if (k === 'sum') sums(u); else if (k === 'ex') bank(u); else if (k === 'do' && DOCS.byId(a)) exercise(a); else if (t && k === 'prepu') preps(u); else if (t && k === 'prep' && find(n)) prep(find(n)); else if (t && k === 'exam') exam(); else { colour(); home(); if (k === 'u') return $('s-' + u).scrollIntoView(); }
    if (last !== null && last !== h) scrollTo(0, 0); last = h; };
  addEventListener('hashchange', show); ready.then(() => { if (!$('app').hidden && !/^#?(|home|u-\d)$/.test(location.hash)) show(); });
  // a new version of the page reloads it: the host gives back what was on the screen
  const hot = window.claude?.hot, start = async d => { if (d?.S) take(d.S); if (held || S.role === 'teacher') { S.role = ''; if (await known()) S.role = 'teacher'; } show(); }; hot?.snapshot?.(() => ({ S })); if (hot?.ready) hot.ready(start); else start(hot?.data);
}
