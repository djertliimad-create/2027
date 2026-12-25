// Sign-in and registration for teachers and pupils. Accounts stay in this browser: a list of names, the work of each
// person under its own key, and who is signed in. A teacher also needs the password whose fingerprint is in key.js.
window.ACCOUNT = (() => {
  const { MATH, KEY } = window, $ = id => document.getElementById(id), esc = MATH.esc;
  // storage can be blocked: everything then lives until the page is closed
  const get = (k, s = 'localStorage') => { try { return window[s].getItem(k); } catch { return null; } };
  const put = (k, v, s = 'localStorage') => { try { v === null ? window[s].removeItem(k) : window[s].setItem(k, v); } catch { } };
  const read = k => { try { const o = JSON.parse(get(k)); return o && typeof o === 'object' ? o : null; } catch { return null; } };
  const both = (k, v) => { put(k, v, 'sessionStorage'); put(k, v); };

  const fine = a => a && typeof a.id === 'string' && typeof a.name === 'string' && ['pupil', 'teacher'].includes(a.role);
  const box = read('gm-acc') || {}, list = Array.isArray(box.list) ? box.list.filter(fine) : []; let moved = !!box.moved, me = null, on = {};
  const save = () => put('gm-acc', JSON.stringify({ list, moved }));
  const work = a => read('gm-u-' + a.id) || {}, keep = S => { if (me) put('gm-u-' + me.id, JSON.stringify(S)); };
  const same = s => s.normalize('NFKC').replace(/[\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim().toLowerCase();

  // the password gives a token, and key.js holds the fingerprint of the right token.
  // The token, not the password, is remembered: for this tab, or on this device if the teacher asks for it.
  const bytes = s => new TextEncoder().encode(s), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  const clean = s => s.normalize('NFKC').replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[\s\-–_]/g, '').toLowerCase();
  const stretch = async (p, salt, iterations) => hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(salt), iterations }, await crypto.subtle.importKey('raw', bytes(clean(p)), 'PBKDF2', false, ['deriveBits']), 256));
  const right = async t => !!t && hex(await crypto.subtle.digest('SHA-256', bytes(t))) === KEY.hash;
  const known = async () => { for (const s of ['sessionStorage', 'localStorage']) try { if (await right(get('gm-key', s))) return true; } catch { } return false; };

  const add = a => { a.id = a.role[0] + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); list.push(a); save(); return a; };
  const enter = (a, stay, data) => { me = a; put('gm-me', a.id, 'sessionStorage'); if (stay) put('gm-me', a.id); on.in(a, data || work(a)); };
  // what a teacher saved before accounts existed goes to the first teacher account
  const claim = () => { const o = moved ? null : read('gm-app'); moved = true; save(); return o; };
  const out = () => { me = null; both('gm-me', null); both('gm-key', null); F = null; pick(); on.out(); };
  const remove = () => { const i = list.indexOf(me); if (i >= 0) list.splice(i, 1); put('gm-u-' + me.id, null); save(); out(); };

  // ---- the form
  const WHO = { pupil: 'التلميذ', teacher: 'الأستاذ' }; let F = null; // role, mode, chosen account and typed names; never a password
  const pick = () => { $('pick').hidden = false; $('login').hidden = true; $('login').innerHTML = ''; };
  const field = (id, label, extra = '', hint = '') => `<label>${label}<input id="${id}" value="${esc(F[id] || '')}" ${extra}></label>${hint ? `<p class="hint">${hint}</p>` : ''}`;
  const secret = (id, label, extra) => `<label for="${id}">${label}</label><div class="pass"><input id="${id}" type="password" autocapitalize="none" spellcheck="false" dir="ltr" aria-describedby="lmsg" ${extra}><button type="button" id="lshow" aria-pressed="false">إظهار</button></div>`;
  const stay = '<label class="in-row"><input type="checkbox" id="lkeep">تذكرني على هذا الجهاز</label>';
  const say = t => { $('lmsg').textContent = t; };
  const form = (role, mode, old) => { const mine = list.filter(a => a.role === role); F = { ...(old || F || {}), role, mode }; if (mode === 'in' && !mine.some(a => a.id === F.who)) F.who = mine.length === 1 ? mine[0].id : '';
    const a = mine.find(x => x.id === F.who), T = role === 'teacher', up = mode === 'up'; $('pick').hidden = true; $('login').hidden = false;
    $('login').innerHTML = `<div class="seg" id="lmode"><button type="button" data-m="in" aria-pressed="${!up}">دخول</button><button type="button" data-m="up" aria-pressed="${up}">اشتراك جديد</button></div><h2>${up ? 'اشتراك ' + WHO[role] : 'دخول ' + WHO[role]}</h2>
${up ? field('lname', 'الاسم واللقب', 'required maxlength="60" autocomplete="name"') + (T ? `<div class="two">${field('lschool', 'المؤسسة', 'maxlength="80" autocomplete="off"')}${field('lyear', 'السنة الدراسية', 'maxlength="20" autocomplete="off"')}</div>${field('lgroup', 'القسم', 'maxlength="40" autocomplete="off"', 'هذه المعلومات تظهر في رأس وثائقك. يمكنك تغييرها لاحقا.')}` + secret('lpass', 'كلمة سر الأساتذة', 'required autocomplete="current-password"') + '<p class="hint">يعطيها لك صاحب التطبيق.</p>' + stay : field('lgroup', 'القسم (اختياري)', 'maxlength="40" autocomplete="off"') + secret('lpass', 'رمز سري (اختياري)', 'autocomplete="new-password"') + '<p class="hint">الرمز يمنع زملاءك من فتح حسابك على هذا الجهاز. لا تنسه: لا يمكن استرجاعه.</p>')
    : mine.length ? `<div class="who" id="lwho" role="group" aria-label="اختر اسمك">${mine.map(x => `<button type="button" data-id="${esc(x.id)}" aria-pressed="${x === a}">${esc(x.name)}${x.group ? `<small>${esc(x.group)}</small>` : ''}</button>`).join('')}</div>${T ? secret('lpass', 'كلمة سر الأساتذة', 'required autocomplete="current-password"') + stay : a?.code ? secret('lpass', 'رمزك السري', 'required autocomplete="current-password"') + stay : ''}` : `<p>لا يوجد اشتراك ${WHO[role].slice(2)} على هذا الجهاز بعد. أنشئ اشتراكا جديدا، لا يأخذ إلا دقيقة.</p>`}
<p id="lmsg" role="alert"></p><div class="row">${up || mine.length ? `<button class="main" id="lgo">${up ? 'اشترك وادخل' : 'دخول'}</button>` : '<button type="button" class="main" id="lnew">اشتراك جديد</button>'}<button type="button" id="lback">رجوع</button></div>
<p class="hint">حسابك محفوظ في هذا المتصفح على هذا الجهاز فقط.${T && !up ? ' نسيت كلمة السر؟ اطلبها من صاحب التطبيق.' : ''}</p>`;
    $('login').querySelectorAll('input:not([type=password],[type=checkbox])').forEach(i => i.oninput = () => { F[i.id] = i.value; });
    $('lmode').onclick = e => { const m = e.target.dataset.m; if (m && m !== mode) form(role, m); }; if ($('lnew')) $('lnew').onclick = () => form(role, 'up'); $('lback').onclick = () => { F = null; pick(); $(`${role}-${mode}`).focus(); };
    if ($('lwho')) $('lwho').onclick = e => { const b = e.target.closest('button'); if (!b) return; F.who = b.dataset.id; const x = mine.find(y => y.id === F.who); if (!T && !x.code) return enter(x, true); form(role, 'in'); $('lpass')?.focus(); };
    if ($('lshow')) $('lshow').onclick = () => { const s = $('lpass').type === 'password'; $('lpass').type = s ? 'text' : 'password'; $('lshow').textContent = s ? 'إخفاء' : 'إظهار'; $('lshow').setAttribute('aria-pressed', s); };
    if (!old) ($('lname') || $('lpass') || $('lwho')?.querySelector('button') || $('lnew'))?.focus(); };

  // the teacher's password: keeps the token when it is right
  const pass = async () => { const t = await stretch($('lpass').value, KEY.salt, KEY.rounds); if (!await right(t)) { say('كلمة السر غير صحيحة. تأكد منها ثم حاول مرة أخرى.'); $('lpass').select(); return false; } put('gm-key', t, 'sessionStorage'); if ($('lkeep').checked) put('gm-key', t); return true; };
  const submit = async () => { const { role, mode, who } = F, T = role === 'teacher';
    if (mode === 'up') { const name = $('lname').value.trim().replace(/\s+/g, ' '); if (!name) { say('اكتب اسمك أولا.'); return $('lname').focus(); }
      if (list.some(a => a.role === role && same(a.name) === same(name))) { say('يوجد حساب بهذا الاسم على هذا الجهاز. اختر «دخول»، أو اكتب الاسم واللقب كاملين.'); return $('lname').focus(); }
      const v = id => $(id)?.value.trim() || '', group = v('lgroup'), school = v('lschool'), year = v('lyear');
      if (T) { if (!await pass()) return; const stays = $('lkeep').checked, old = claim() || {}, h = old.head || {}; F = null; return enter(add({ role, name, group, school, year }), stays, { ...old, head: { ...h, teacher: name, school: school || h.school || '', group: group || h.group || '', year: year || h.year || '' } }); }
      const c = $('lpass').value; let code; if (clean(c)) { const s = hex(crypto.getRandomValues(new Uint8Array(12))); code = { s, h: await stretch(c, s, 200000) }; } F = null; return enter(add({ role, name, group, ...(code ? { code } : {}) }), !code); }
    const a = list.find(x => x.id === who && x.role === role); if (!a) return say('اختر اسمك أولا.');
    if (T) { if (!await pass()) return; } else if (a.code && await stretch($('lpass').value, a.code.s, 200000) !== a.code.h) { say('الرمز غير صحيح. حاول مرة أخرى.'); return $('lpass').select(); }
    const stays = T || a.code ? $('lkeep').checked : true; F = null; enter(a, stays); };

  const init = hooks => { on = hooks; $('face').innerHTML = window.EXPLAIN.FACE; for (const r of ['pupil', 'teacher']) for (const m of ['in', 'up']) $(`${r}-${m}`).onclick = () => form(r, m);
    $('login').onsubmit = async e => { e.preventDefault(); const b = $('lgo'); if (!b || b.disabled) return; const t = b.textContent; b.disabled = true; b.textContent = 'جاري التحقق...'; say(''); try { await submit(); } catch { if ($('lmsg')) say('هذا المتصفح لا يستطيع التحقق من الرمز. حدّث المتصفح أو استعمل متصفحا آخر.'); } if (b.isConnected) { b.disabled = false; b.textContent = t; } }; };
  // d: what the page gave before it was replaced by a newer version
  const start = async d => { const id = d?.me?.id || get('gm-me', 'sessionStorage') || get('gm-me'); let a = list.find(x => x.id === id); if (!a && fine(d?.me) && d.me.role === 'pupil') list.push(a = d.me);
    if (a && (a.role !== 'teacher' || await known())) { me = a; return on.in(a, d?.S || work(a)); }
    const o = !a && !moved ? d?.S?.role ? d.S : read('gm-app') : null; // a teacher who was signed in before accounts existed
    if (o?.role === 'teacher' && await known()) { claim(); const h = o.head || {}; return enter(add({ role: 'teacher', name: h.teacher || 'الأستاذ', group: h.group || '', school: h.school || '', year: h.year || '' }), await right(get('gm-key')), o); }
    both('gm-me', null); on.out(); if (d?.F?.role) form(d.F.role, d.F.mode, d.F); };
  const snap = () => ({ me: me && { id: me.id, role: me.role, name: me.name, group: me.group }, F });
  return { init, start, out, keep, remove, snap, save, me: () => me, taken: n => list.some(a => a !== me && a.role === me.role && same(a.name) === same(n)) };
})();
