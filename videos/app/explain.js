// The teacher who explains: a board that plays one step of the lesson video at a time, simple words, an example
// from daily life, a question at the end, and questions to Claude where the page runs inside Claude.
// Texts: spoken.js (what the voice of the video says), les-*.js (more detail), simple.js (example, idea, question).
window.EXPLAIN = (() => {
  const { MATH, DOCS, TEXT, SUM, SIMPLE, SPOKEN } = window, $ = id => document.getElementById(id), T = MATH.text, esc = MATH.esc, bare = s => s.replace(/\*([^*]+)\*/g, '$1');

  // the drawn teacher: points at the board on the right
  const FACE = `<svg class="tch" viewBox="0 0 240 250" role="img" aria-label="الأستاذ">
<path d="M30 250c0-62 24-92 62-98h28c40 6 62 38 62 98z" fill="#fdfefe" stroke="#b9c5cc" stroke-width="2.5"/>
<path d="M84 152l22 34 23-34 6 98H78z" fill="#dfe8ec"/><path d="M99 176h15l6 58-13.5 14-13.5-14z" fill="#3b6a87"/><path d="M97 166h19l-4 13h-11z" fill="#2f566e"/>
<path d="M84 151L70 176l20 9-8 9 21 56M129 151l14 25-20 9 8 9-21 56" fill="#fdfefe" stroke="#b9c5cc" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M92 128h29v28c-5 12-24 12-29 0z" fill="#d79f78"/>
<path d="M62 84c0-34 18-50 45-50s45 16 45 50c0 34-19 60-45 60S62 118 62 84z" fill="#e8b792"/>
<ellipse cx="61" cy="91" rx="8" ry="12" fill="#dfa983"/><ellipse cx="153" cy="91" rx="8" ry="12" fill="#dfa983"/>
<path d="M60 86c-5-42 18-60 48-60 32 0 52 20 46 60-4-3-6-10-6-20-14 1-30-3-40-13-8 9-24 13-41 12 0 10-3 18-7 21z" fill="#3d332f"/>
<path d="M66 104c4 30 20 44 41 44s37-14 41-44c-5 10-14 14-22 11-6-3-13-4-19-4s-13 1-19 4c-8 3-17-1-22-11z" fill="#4a3d37"/>
<ellipse class="mouth" cx="107" cy="126" rx="11" ry="4" fill="#7d2f33"/>
<path d="M76 74c5-5 14-6 20-2M118 72c6-4 15-3 20 2" fill="none" stroke="#3d332f" stroke-width="4.5" stroke-linecap="round"/>
<g class="eyes" fill="#2b2523"><ellipse cx="87" cy="90" rx="4.5" ry="5.5"/><ellipse cx="128" cy="90" rx="4.5" ry="5.5"/></g>
<g fill="#ffffff2e" stroke="#3a4750" stroke-width="3"><rect x="70" y="78" width="33" height="25" rx="10"/><rect x="112" y="78" width="33" height="25" rx="10"/><path d="M103 88q4.5-4 9 0" fill="none"/></g>
<path d="M107 96c-1 6-4 9-4 12 2 2 6 2 8 0" fill="none" stroke="#c48a63" stroke-width="2.5" stroke-linecap="round"/>
<g class="arm"><path d="M202 128L236 32" stroke="#a05a2c" stroke-width="5" stroke-linecap="round"/><path d="M158 176c10 22 18 24 26 16l22-42-17-9-19 26z" fill="#fdfefe" stroke="#b9c5cc" stroke-width="2.5" stroke-linejoin="round"/><path d="M186 141c0-11 7-17 15-15 9 2 10 11 5 18l-5 8z" fill="#e8b792"/></g></svg>`;

  // reading aloud what is not in the video: a Claude voice, or an Arabic voice of the device
  let tts = null, sample = null, mute = false, talk = 0, loud = false;
  const face = on => document.querySelectorAll('.ex .tch').forEach(e => e.classList.toggle('talk', on));
  const SAY = [[/\{([^{}|]+)\|([^{}|]+)\}/g, ' $1 على $2 '], [/N\/mm²/g, ' نيوتن على المليمتر المربع '], [/mm²/g, ' مليمتر مربع '], [/\bmm\b/g, ' مليمتر '], [/tr\/min/g, ' دورة في الدقيقة '], [/N\.m/g, ' نيوتن متر '], [/%/g, ' في المائة '], [/÷/g, ' على '], [/×/g, ' ضرب '], [/=/g, ' يساوي '], [/\+/g, ' زائد '], [/ - /g, ' ناقص '], [/(^|\s)-(?=\d)/g, '$1 ناقص '], [/π/g, ' بي '], [/σ/g, ' سيغما '], [/τ/g, ' تو '], [/η/g, ' إيتا '], [/β/g, ' بيتا '], [/⁺/g, ' زائد'], [/⁻/g, ' ناقص'], [/[$*_{}()|]/g, ' ']];
  const aloud = s => SAY.reduce((t, [a, b]) => t.replace(a, b), s).replace(/\s+/g, ' ').trim();
  const arabic = () => { try { return speechSynthesis.getVoices().find(v => /^ar/i.test(v.lang)) || null; } catch { return null; } };
  const voice = () => !!(tts || arabic());
  const hush = () => { talk++; loud = false; face(false); try { tts?.stop(); } catch { } try { speechSynthesis.cancel(); } catch { } };
  const say = async s => { hush(); if (mute || !voice()) return; const k = talk, t = aloud(s).slice(0, 1900); loud = true; face(true);
    try { if (tts) await tts.speak(t, { language: 'ar' }); else await new Promise(done => { const u = new SpeechSynthesisUtterance(t); u.voice = arabic(); u.lang = u.voice.lang; u.rate = .95; u.onend = u.onerror = done; speechSynthesis.speak(u); }); }
    catch (e) { if (e?.code === 'not_granted' || e?.code === 'unavailable') { tts = null; } } if (k === talk) { loud = false; face(false); } };

  let X = null, L = null, P = null, at = 0, raf = 0, slow = false; // X: what app.js gives, L: lesson, P: step being played, at: page of the explanation
  const steps = l => SPOKEN[l[0]].slice(1).map(([a, b, x], i) => { const [h, more, f] = TEXT[l[0]][i]; return { a, b, x, h, more: bare(more), f }; });
  const hook = l => SPOKEN[l[0]][0];
  const mix = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // one question with three answers: a lesson, or a question of the teacher written like those of simple.js. first(good or not, which answer) after the first try, right() when the good one is found
  const ask = (host, id, { first, right, once }) => {
    const [, , q, good, b, c, why] = Array.isArray(id) ? id : SIMPLE[id], three = [good, b, c].filter(Boolean); let tried = false;
    host.innerHTML = `<p class="qq">${T(q)}</p><div class="opts">${mix(three).map(o => `<button type="button" data-o="${esc(o)}"><span>${T(o)}</span></button>`).join('')}</div><div class="why" role="status"></div>`;
    host.querySelector('.opts').onclick = e => { const o = e.target.closest('button'); if (!o || o.disabled) return; const ok = o.dataset.o === good, all = [...host.querySelectorAll('.opts button')];
      o.classList.add(ok ? 'ok' : 'no'); o.disabled = true; if (!tried) { tried = true; first?.(ok, three.indexOf(o.dataset.o)); }
      if (ok || once) { all.forEach(x => { x.disabled = true; if (x.dataset.o === good) x.classList.add('ok'); }); }
      host.querySelector('.why').innerHTML = ok ? `<b>صحيح. أحسنت!</b> ${T(why)}` : once ? `<b>الجواب الصحيح: ${T(good)}.</b> ${T(why)}` : '<b>ليس هذا.</b> فكر في مثال الدرس، ثم حاول مرة أخرى.';
      if (ok || once) right?.(ok, why); };
  };

  // ---- the board
  const still = (l, i) => `<div class="still" style="background-image:url(steps/${l[2]}.webp);background-size:100% ${TEXT[l[0]].length * 100}%;background-position:0 ${i / (TEXT[l[0]].length - 1) * 100}%"></div>`;
  const chalk = (t, small) => `<div class="chalk"><div>${small ? `<small>${T(small)}</small>` : ''}${[].concat(t).map(x => `<p>${T(x)}</p>`).join('')}</div></div>`;
  const halt = () => { cancelAnimationFrame(raf); P = null; const v = $('xv'); if (v && !v.paused) v.pause(); };
  const stop = () => { halt(); hush(); };
  const mark = () => { const v = $('xv'), b = $('pp'); if (!v || !b) return; const on = !v.paused; b.setAttribute('aria-label', on ? 'إيقاف مؤقت' : 'تشغيل'); b.classList.toggle('on', on); face(loud || on && !v.muted && !v.seeking); };
  const tick = () => { const v = $('xv'); if (!P || !v) return; if (v.currentTime >= P.b) { v.pause(); P = null; mark(); $('bd').classList.add('end'); return; } if (!v.seeking && v.readyState > 1 && v.currentTime >= P.a - .3) $('bd').classList.add('on'); face(!v.paused && !v.seeking && !v.muted); raf = requestAnimationFrame(tick); };
  const play = s => { const v = $('xv'); hush(); if (!v || !s.b) return say(s.x); halt(); P = s; v.muted = mute; v.playbackRate = slow ? .8 : 1; $('bd').classList.remove('end'); if (v.currentTime < s.a - 1.4 || v.currentTime >= s.b - .2) { $('bd').classList.remove('on'); v.currentTime = Math.max(0, s.a - .2); }
    v.play().catch(e => { if (P === s && e?.name !== 'AbortError') { halt(); $('bd').classList.remove('on'); mark(); if (e?.name !== 'NotAllowedError') say(s.x); } }); raf = requestAnimationFrame(tick); };

  const board = i => { const S = steps(L), s = S[i - 1], b = $('bd'), v = $('xv'); b.classList.remove('on', 'end'); let h = '';
    if (!i) h = chalk(hook(L), 'سؤال الدرس'); else if (i > S.length) h = chalk(SIMPLE[L[0]][1], 'الفكرة في جملة واحدة'); else h = still(L, i - 1);
    $('pic').innerHTML = h; b.classList.toggle('vid', !!(v && s)); $('pp').hidden = !(v && s); };

  // ---- one page of the explanation: 0 the question and the example, 1..n the steps, n+1 the idea and the test
  const page = (i, run) => { stop(); const S = steps(L), n = S.length, s = S[i - 1], E = SIMPLE[L[0]], last = i > n; at = i; X.seen(L[0], i); board(i); if (run && $('ex').getBoundingClientRect().top < 0 && !document.fullscreenElement) $('ex').scrollIntoView();
    $('bar').innerHTML = Array.from({ length: n + 2 }, (_, k) => `<i${k <= i ? ' class="on"' : ''}></i>`).join(''); $('pos').textContent = !i ? 'البداية' : last ? 'سؤال الفهم' : `الخطوة ${i} من ${n}`;
    const read = voice() ? '<button id="xr">استمع</button>' : '', back = i ? '<button id="xb">السابق</button>' : '';
    if (!i) { $('bub').innerHTML = `<h2>${X.name ? `مرحبا ${esc(X.name)}` : 'مرحبا'}</h2><p>فكر في السؤال المكتوب على السبورة. سنجيب عنه معا خطوة بخطوة.</p><p><b>مثال من الحياة.</b> ${T(E[0])}</p>`; $('act').innerHTML = `<button class="main" id="xn">ابدأ الشرح</button>${read}`; if ($('xr')) $('xr').onclick = () => say(`${hook(L)} ${E[0]}`); }
    else if (!last) { $('bub').innerHTML = `<h2>${T(s.h)}</h2><p class="big">${T(s.x)}</p><div id="more" hidden></div>`; $('act').innerHTML = `<button class="main" id="xn">فهمت، أكمل</button><button id="xa">أعد الشرح</button>${s.more ? '<button id="xm" aria-expanded="false">وضح أكثر</button>' : ''}${back}`;
      const b = $('bd'); $('xa').onclick = () => { const v = $('xv'); if (v && s.b) v.currentTime = Math.max(0, s.a - .2); play(s); }; if ($('xm')) $('xm').onclick = () => { const o = $('more').hidden; $('more').hidden = !o; $('xm').setAttribute('aria-expanded', o); if (o) { $('more').innerHTML = `<p>${T(s.more)}</p>`; halt(); mark(); say(s.more); if (s.f) { b.classList.remove('on', 'end'); $('pic').innerHTML = `<div class="sheetlet">${s.f(true)}</div>`; const g = $('pic').querySelector('svg'); if (g.viewBox.baseVal.width < 420) g.style.minWidth = 0; } } else { hush(); if (s.f) $('pic').innerHTML = still(L, i - 1); } }; if (run) play(s); }
    else { $('bub').innerHTML = '<h2>هل فهمت؟ أجب عن هذا السؤال</h2><div id="qz"></div>'; $('act').innerHTML = `${back}<button id="xs">أعد الدرس من البداية</button>`; $('xs').onclick = () => page(0); const k = X.next(L);
      ask($('qz'), L[0], { first: ok => X.first?.(L[0], ok), right: (_, why) => { X.done(L[0]); say('صحيح. أحسنت! ' + why); $('act').innerHTML = `${k ? `<a class="btn main" href="#explain-${k[0]}">الدرس التالي: ${esc(k[3])}</a>` : ''}<a class="btn" href="#task-${L[0]}">تمارين الدرس</a><button id="xs">أعد الدرس من البداية</button>`; $('xs').onclick = () => page(0); } }); if (run) say(`${E[1]} ${E[2]}`); }
    if ($('xn')) $('xn').onclick = () => page(at + 1, true); if ($('xb')) $('xb').onclick = () => page(at - 1, true); mark(); hints(); };

  // ---- questions to the teacher (Claude answers)
  let talkLog = [], ctl = null;
  const hints = () => { if (!$('hint')) return; const s = steps(L)[at - 1]; $('hint').innerHTML = [s ? `لم أفهم «${s.h}». اشرحه بكلمات أسهل` : 'اشرح لي فكرة الدرس بكلمات أسهل', 'أعطني مثالا آخر من الحياة اليومية', 'ما الخطأ الذي يقع فيه التلاميذ كثيرا في هذا الدرس؟'].map(x => `<button type="button"><span>${T(x)}</span></button>`).join(''); };
  const about = () => { const id = L[0], m = SUM[id], s = steps(L)[at - 1]; return `أنت أستاذ هندسة ميكانيكية في الجزائر، السنة الثالثة ثانوي تقني رياضي. تشرح لتلميذ لم يفهم بعد.
الدرس: ${L[3]} (${L[4]}).
التعريف: ${bare(m.d)}
النقاط: ${m.p.map(bare).join(' | ')}
الشرح: ${steps(L).map((x, i) => `${i + 1}) ${x.h}: ${x.more || x.x}`).join(' ')}
${s ? `التلميذ يقرأ الآن الخطوة: ${s.h}.` : ''}
قواعد الجواب: عربية فصحى سهلة وجمل قصيرة، 120 كلمة على الأكثر، ومثال بسيط عند الحاجة. استعمل مصطلحات الدرس ورموزه كما هي. نص عادي فقط: بدون Markdown وبدون LaTeX وبدون نجوم. إذا كان السؤال خارج المادة، قل ذلك بلطف وارجع إلى الدرس. إذا لم تكن متأكدا، قل ذلك وانصح التلميذ بسؤال أستاذه.`; };
  const send = async q => { if (!sample || ctl || !q.trim()) return; stop(); mark(); ctl = new AbortController(); const box = document.createElement('div'); box.className = 'qa'; box.innerHTML = `<p class="me"><b>سؤالك:</b> <span dir="auto"></span></p><p class="he" dir="auto" role="status">الأستاذ يفكر...</p>`; box.querySelector('span').textContent = q; $('log').prepend(box); const out = box.querySelector('.he'), id = L[0]; $('aq').value = ''; $('ago').disabled = true;
    try { const r = await sample([{ role: 'user', content: about() }, { role: 'assistant', content: 'حاضر. ما هو سؤالك؟' }, ...talkLog.slice(-6), { role: 'user', content: q }], { cache: false, modelTier: 'default', signal: ctl.signal, onText: ({ text }) => { if (text) out.textContent = text; } });
      out.textContent = r.text; talkLog.push({ role: 'user', content: q }, { role: 'assistant', content: r.text }); if (voice()) { const b = document.createElement('button'); b.textContent = 'استمع إلى الجواب'; b.onclick = () => say(r.text); box.append(b); } }
    catch (e) { if (e?.code === 'not_granted') { sample = null; box.remove(); if ($('ask')) $('ask').hidden = true; } else out.textContent = e?.code === 'rate_limited' ? 'أسئلة كثيرة متتالية. انتظر قليلا ثم اسأل مرة أخرى.' : 'لم يصل الجواب. حاول مرة أخرى بعد قليل.'; }
    ctl = null; if ($('ago')) $('ago').disabled = false; if (L?.[0] !== id) talkLog = []; };
  const asker = () => { const a = $('ask'); if (!a || !sample || a.innerHTML) return; a.hidden = false; a.innerHTML = `<h2>اسأل الأستاذ</h2><div class="row" id="hint"></div><form id="af"><input id="aq" maxlength="400" autocomplete="off" aria-label="سؤالك" placeholder="اكتب سؤالك عن الدرس"><button class="main" id="ago">اسأل</button></form><p class="soft">يجيب الذكاء الاصطناعي Claude، وقد يخطئ أحيانا. تأكد من الجواب مع أستاذك.</p><div id="log"></div>`;
    hints(); $('hint').onclick = e => { const b = e.target.closest('button'); if (b) send(b.textContent); }; $('af').onsubmit = e => { e.preventDefault(); send($('aq').value); }; };

  const open = (l, host, ctx, from = 0) => { stop(); X = ctx; L = l; talkLog = []; ctl?.abort(); const n = steps(l).length; slow = false;
    host.innerHTML = `<div class="ex" id="ex"><div class="tab"><div class="board" id="bd"><div id="pic"></div><video id="xv" src="${l[2]}.mp4" playsinline preload="metadata" tabindex="-1" aria-hidden="true"></video><button id="pp" hidden></button></div>
<div class="row small"><button id="xq" aria-pressed="${mute}">${mute ? 'الصوت متوقف' : 'الصوت يعمل'}</button><button id="xw" aria-pressed="false">أبطأ</button>${document.fullscreenEnabled ? '<button id="xf">شاشة كاملة</button>' : ''}</div></div>
<div class="talk"><div class="prog"><span id="pos"></span><div id="bar" aria-hidden="true"></div></div><div class="bub" id="bub" aria-live="polite"></div>${FACE}<div class="row" id="act"></div></div></div><section class="ask" id="ask" hidden></section>`;
    const v = $('xv'); if (v) { v.onplay = v.onpause = v.onseeked = mark; v.ontimeupdate = () => { if (P && v.currentTime >= P.b + .3) tick(); }; $('pp').onclick = () => { const s = steps(L)[at - 1]; if (!v.paused) { v.pause(); return; } if (P) v.play().catch(() => { }); else if (s) play(s); }; }
    if ($('xq')) $('xq').onclick = () => { mute = !mute; if (v) v.muted = mute; if (mute) hush(); $('xq').setAttribute('aria-pressed', mute); $('xq').textContent = mute ? 'الصوت متوقف' : 'الصوت يعمل'; mark(); };
    if ($('xw')) $('xw').onclick = () => { slow = !slow; v.playbackRate = slow ? .8 : 1; $('xw').setAttribute('aria-pressed', slow); };
    if ($('xf')) $('xf').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : $('ex').requestFullscreen()).catch(() => { $('xf').hidden = true; });
    asker(); page(Math.min(Math.max(0, from), n + 1)); };
  document.addEventListener('fullscreenchange', () => { if ($('xf')) $('xf').textContent = document.fullscreenElement ? 'خروج من الشاشة الكاملة' : 'شاشة كاملة'; });

  // Claude's voice and answers arrive later, or never
  const lift = async n => { try { return await window.claude?.use?.(n) || null; } catch { return null; } };
  const late = () => { if ($('ex') && !at) page(0); };
  lift('tts').then(t => { tts = t; if (t) late(); }); lift('sample').then(s => { sample = s; if (s) asker(); }); try { speechSynthesis.onvoiceschanged = () => { speechSynthesis.onvoiceschanged = null; if (arabic()) late(); }; } catch { }
  return { open, stop, ask, mix, hook, FACE, steps, aloud };
})();
