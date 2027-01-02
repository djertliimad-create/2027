// Sign-in and registration for teachers and pupils. Accounts stay in this browser: a list of names, the work of each
// person under its own key, and who is signed in. An account has a first name, a family name, an e-mail and a secret code
// (only a fingerprint of the code is kept). A teacher also gives, once, the password whose fingerprint is in key.js.
// Accounts made before e-mails existed still open with the name.
window.ACCOUNT = (() => {
  const { MATH, KEY } = window, $ = id => document.getElementById(id), esc = MATH.esc;
  // storage can be blocked: everything then lives until the page is closed
  const get = (k, s = 'localStorage') => { try { return window[s].getItem(k); } catch { return null; } };
  const put = (k, v, s = 'localStorage') => { try { v === null ? window[s].removeItem(k) : window[s].setItem(k, v); } catch { } };
  // the night colours: a choice of this device, kept from one visit to the next
  const night = on => { if (on !== undefined) { put('gm-night', on ? '1' : null); document.documentElement.classList.toggle('night', on); } return document.documentElement.classList.contains('night'); }; if (get('gm-night')) night(true);
  const read = k => { try { const o = JSON.parse(get(k)); return o && typeof o === 'object' ? o : null; } catch { return null; } };
  const both = (k, v) => { put(k, v, 'sessionStorage'); put(k, v); };

  const fine = a => a && typeof a.id === 'string' && typeof a.name === 'string' && ['pupil', 'teacher'].includes(a.role);
  const box = read('gm-acc') || {}, list = Array.isArray(box.list) ? box.list.filter(fine) : []; let moved = !!box.moved, me = null, on = {};
  const save = () => put('gm-acc', JSON.stringify({ list, moved }));
  const work = a => read('gm-u-' + a.id) || {}, works = role => list.filter(a => a.role === role && a !== me).map(work), keep = S => { if (me) put('gm-u-' + me.id, JSON.stringify(S)); };

  // the password gives a token, and key.js holds the fingerprint of the right token.
  // The token, not the password, is remembered: for this tab, or on this device if the teacher asks for it.
  const bytes = s => new TextEncoder().encode(s), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  const clean = s => s.normalize('NFKC').replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[\s\-–_]/g, '').toLowerCase();
  const stretch = async (p, salt, iterations) => hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(salt), iterations }, await crypto.subtle.importKey('raw', bytes(clean(p)), 'PBKDF2', false, ['deriveBits']), 256));
  const right = async t => !!t && hex(await crypto.subtle.digest('SHA-256', bytes(t))) === KEY.hash;
  const known = async () => { for (const s of ['sessionStorage', 'localStorage']) try { if (await right(get('gm-key', s))) return true; } catch { } return false; };

  const mail = m => m.normalize('NFKC').replace(/\s/g, '').toLowerCase(), isMail = m => /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(m), old = a => !a.mail || !a.code, ROUNDS = 200000, SHORT = 6;
  // the teachers' token is kept inside the account, covered by the owner's code: the code alone opens the teacher's side again
  const cover = (a, b) => a.replace(/../g, (x, i) => (parseInt(x, 16) ^ parseInt(b.substr(i, 2), 16)).toString(16).padStart(2, '0'));
  const token = async () => { for (const s of ['sessionStorage', 'localStorage']) { const t = get('gm-key', s); if (await right(t)) return t; } return ''; };
  const lock = async (a, c, t = '') => { const s = hex(crypto.getRandomValues(new Uint8Array(12))); a.code = { s, h: await stretch(c, s, ROUNDS) }; if (t) a.k = cover(t, await stretch(c, s + 'k', ROUNDS)); };
  const opens = async (a, c) => await stretch(c, a.code.s, ROUNDS) === a.code.h;
  const setCode = async c => { await lock(me, c, me.role === 'teacher' ? await token() : ''); save(); };

  const add = a => { a.id = a.role[0] + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); list.push(a); save(); return a; };
  const enter = (a, stay, data) => { me = a; put('gm-me', a.id, 'sessionStorage'); if (stay) put('gm-me', a.id); on.in(a, data || work(a)); };
  // what a teacher saved before accounts existed goes to the first teacher account
  const claim = () => { const o = moved ? null : read('gm-app'); moved = true; save(); return o; };
  const out = () => { me = null; both('gm-me', null); both('gm-key', null); F = null; pick(); on.out(); };
  const remove = () => { const i = list.indexOf(me); if (i >= 0) list.splice(i, 1); put('gm-u-' + me.id, null); save(); out(); };

  // ---- the form
  const WHO = { pupil: 'التلميذ', teacher: 'الأستاذ' }; let F = null; // role, mode, chosen account and typed names; never a code or a password
  const pick = () => { $('pick').hidden = false; $('login').hidden = true; $('login').innerHTML = ''; };
  const field = (id, label, extra = '') => `<label>${label}<input id="${id}" value="${esc(F[id] || '')}" ${extra}></label>`;
  const secret = (id, label, extra, hint) => `<div><label for="${id}">${label}</label><div class="pass"><input id="${id}" type="password" autocapitalize="none" spellcheck="false" dir="ltr" aria-describedby="lmsg" ${extra}><button type="button" data-see="${id}" aria-pressed="false">إظهار</button></div>${hint ? `<p class="hint">${hint}</p>` : ''}</div>`;
  const email = () => field('lmail', 'البريد الإلكتروني', 'type="email" required maxlength="120" dir="ltr" autocomplete="email" autocapitalize="none" spellcheck="false" placeholder="nom@exemple.com"');
  const stay = T => `<label class="in-row"><input type="checkbox" id="lkeep"${T ? '' : ' checked'}>تذكرني على هذا الجهاز</label>`;
  const KEYS = ['lkey', 'كلمة سر الأساتذة', 'required autocomplete="off"', 'يعطيها لك صاحب التطبيق. تكتبها مرة واحدة.'];
  const say = t => { $('lmsg').textContent = t; }, stop = (id, t) => { say(t); $(id).focus(); $(id).select?.(); return false; };
  const form = (role, mode, back) => { const mine = list.filter(a => a.role === role), olds = mine.filter(old), T = role === 'teacher', up = mode === 'up'; F = { ...(back || F || {}), role, mode }; if (!olds.some(a => a.id === F.who)) F.who = olds.length === 1 && mine.length === 1 ? olds[0].id : '';
    const a = olds.find(x => x.id === F.who); $('pick').hidden = true; $('login').hidden = false;
    $('login').innerHTML = `<div class="seg" id="lmode"><button type="button" data-m="in" aria-pressed="${!up}">دخول</button><button type="button" data-m="up" aria-pressed="${up}">اشتراك جديد</button></div><h2>${up ? 'اشتراك ' + WHO[role] : 'دخول ' + WHO[role]}</h2>
${up ? `<div class="two">${field('lfirst', 'الاسم', 'required maxlength="40" autocomplete="given-name"')}${field('llast', 'اللقب', 'required maxlength="40" autocomplete="family-name"')}</div>${email()}${secret('lpass', 'الرمز السري', 'required autocomplete="new-password"', `أنت تختاره: ${SHORT} أحرف أو أرقام على الأقل. لا تنسه.`)}${T ? secret(...KEYS) : ''}${stay(T)}<p class="hint">الاشتراك مجاني.</p>`
    : !mine.length ? `<p>لا يوجد اشتراك ${WHO[role].slice(2)} على هذا الجهاز بعد. أنشئ اشتراكا جديدا، لا يأخذ إلا دقيقة.</p>`
    : `${a ? '' : mine.length > olds.length ? email() + secret('lpass', 'الرمز السري', 'required autocomplete="current-password"') + (T ? `<div id="lask" hidden>${secret(KEYS[0], KEYS[1], 'autocomplete="off"')}</div>` : '') + stay(T) : ''}${olds.length ? `${mine.length > olds.length ? '<p class="hint">حساب قديم بدون إيميل؟ اختر اسمك:</p>' : ''}<div class="who" id="lwho" role="group" aria-label="اختر اسمك">${olds.map(x => `<button type="button" data-id="${esc(x.id)}" aria-pressed="${x === a}">${esc(x.name)}${x.group ? `<small>${esc(x.group)}</small>` : ''}</button>`).join('')}</div>` : ''}${!a ? '' : T ? secret('lpass', 'كلمة سر الأساتذة', 'required autocomplete="current-password"') + stay(T) : a.code ? secret('lpass', 'رمزك السري', 'required autocomplete="current-password"') + stay(T) : ''}`}
<p id="lmsg" role="alert"></p><div class="row">${up || a || mine.length > olds.length ? `<button class="main" id="lgo">${up ? 'اشترك وادخل' : 'دخول'}</button>` : mine.length ? '' : '<button type="button" class="main" id="lnew">اشتراك جديد</button>'}<button type="button" id="lback">رجوع</button></div>
<p class="hint">حسابك محفوظ في هذا المتصفح على هذا الجهاز فقط، ولا نرسل أي رسالة إلى بريدك.</p>`;
    $('login').querySelectorAll('input:not([type=password],[type=checkbox])').forEach(i => i.oninput = () => { F[i.id] = i.value; });
    $('lmode').onclick = e => { const m = e.target.dataset.m; if (m && m !== mode) form(role, m); }; if ($('lnew')) $('lnew').onclick = () => form(role, 'up'); $('lback').onclick = () => { F = null; pick(); $(`${role}-${mode}`).focus(); };
    if ($('lwho')) $('lwho').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (F.who === b.dataset.id && mine.length > olds.length) { F.who = ''; return form(role, 'in'); } F.who = b.dataset.id; const x = mine.find(y => y.id === F.who); if (!T && !x.code) return enter(x, true); form(role, 'in'); $('lpass')?.focus(); };
    $('login').querySelectorAll('[data-see]').forEach(b => b.onclick = () => { const i = $(b.dataset.see), s = i.type === 'password'; i.type = s ? 'text' : 'password'; b.textContent = s ? 'إخفاء' : 'إظهار'; b.setAttribute('aria-pressed', s); });
    if (!back) ($('lfirst') || $('lmail') || $('lpass') || $('lwho')?.querySelector('button') || $('lnew'))?.focus(); };

  // the teachers' password: gives its token when it is right
  const pass = async id => { const t = await stretch($(id).value, KEY.salt, KEY.rounds); if (await right(t)) return t; stop(id, 'كلمة سر الأساتذة غير صحيحة. تأكد منها ثم حاول مرة أخرى.'); return ''; };
  const hold = (t, keep) => { put('gm-key', t, 'sessionStorage'); if (keep) put('gm-key', t); }, tidy = s => s.trim().replace(/\s+/g, ' ');
  const submit = async () => { const { role, mode, who } = F, T = role === 'teacher', c = $('lpass').value, stays = !$('lkeep') || $('lkeep').checked;
    if (mode === 'up') { const first = tidy($('lfirst').value), last = tidy($('llast').value), m = mail($('lmail').value); if (!first) return stop('lfirst', 'اكتب اسمك أولا.'); if (!last) return stop('llast', 'اكتب لقبك.'); if (!isMail(m)) return stop('lmail', 'اكتب بريدا إلكترونيا صحيحا، مثل nom@exemple.com');
      if (list.some(a => a.role === role && a.mail === m)) return stop('lmail', 'يوجد اشتراك بهذا البريد على هذا الجهاز. اختر «دخول».'); if (clean(c).length < SHORT) return stop('lpass', `الرمز السري قصير. اكتب ${SHORT} أحرف أو أرقام على الأقل.`);
      const a = { role, name: `${first} ${last}`, first, last, mail: m, plan: 'free' }; if (!T) { await lock(a, c); F = null; return enter(add(a), stays); }
      const t = await pass('lkey'); if (!t) return; await lock(a, c, t); hold(t, stays); const o = claim() || {}, h = o.head || {}; F = null; return enter(add(a), stays, { ...o, head: { ...h, teacher: a.name } }); }
    const x = who && list.find(y => y.id === who && y.role === role); // an account without an e-mail
    if (x) { if (T) { const t = await pass('lpass'); if (!t) return; hold(t, stays); } else if (x.code && !await opens(x, c)) return stop('lpass', 'الرمز غير صحيح. حاول مرة أخرى.'); F = null; return enter(x, stays); }
    const m = mail($('lmail').value), a = list.find(y => y.role === role && y.mail === m && y.code); if (!a) return stop('lmail', 'لا يوجد اشتراك بهذا البريد على هذا الجهاز. تأكد منه، أو أنشئ اشتراكا جديدا.');
    if (!await opens(a, c)) return stop('lpass', 'الرمز السري غير صحيح. حاول مرة أخرى.');
    if (T) { const w = await stretch(c, a.code.s + 'k', ROUNDS); let t = a.k ? cover(a.k, w) : ''; if (!await right(t)) { if ($('lask').hidden) { $('lask').hidden = false; return stop('lkey', 'اكتب كلمة سر الأساتذة لتأكيد حسابك.'); } t = await pass('lkey'); if (!t) return; a.k = cover(t, w); save(); } hold(t, stays); }
    F = null; enter(a, stays); };

  const init = hooks => { on = hooks; $('face').innerHTML = window.EXPLAIN.FACE; for (const r of ['pupil', 'teacher']) for (const m of ['in', 'up']) $(`${r}-${m}`).onclick = () => form(r, m);
    $('login').onsubmit = async e => { e.preventDefault(); const b = $('lgo'); if (!b || b.disabled) return; const t = b.textContent; b.disabled = true; b.textContent = 'جاري التحقق...'; say(''); try { await submit(); } catch { if ($('lmsg')) say('هذا المتصفح لا يستطيع التحقق من الرمز. حدّث المتصفح أو استعمل متصفحا آخر.'); } if (b.isConnected) { b.disabled = false; b.textContent = t; } }; };
  // d: what the page gave before it was replaced by a newer version
  const start = async d => { const id = d?.me?.id || get('gm-me', 'sessionStorage') || get('gm-me'); let a = list.find(x => x.id === id); if (!a && fine(d?.me) && d.me.role === 'pupil') list.push(a = d.me);
    if (a && (a.role !== 'teacher' || await known())) { me = a; return on.in(a, d?.S || work(a)); }
    const o = !a && !moved ? d?.S?.role ? d.S : read('gm-app') : null; // a teacher who was signed in before accounts existed
    if (o?.role === 'teacher' && await known()) { claim(); const h = o.head || {}; return enter(add({ role: 'teacher', name: h.teacher || 'الأستاذ', group: h.group || '', school: h.school || '', year: h.year || '' }), await right(get('gm-key')), o); }
    both('gm-me', null); on.out(); if (d?.F?.role) form(d.F.role, d.F.mode, d.F); };
  const snap = () => ({ me: me && { id: me.id, role: me.role, name: me.name, group: me.group, first: me.first, last: me.last, mail: me.mail }, F });
  return { night, init, works, start, out, keep, remove, snap, save, me: () => me, isMail: m => isMail(mail(m)), mail, setCode, SHORT, short: c => clean(c).length < SHORT, taken: m => list.some(a => a !== me && a.role === me.role && a.mail === mail(m)) };
})();
