/// <reference types="node" />
import { createServer, type Server } from 'node:http'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import worker, { today, type Env } from '../server/index'
import { parseLogin, stretch, weakPassword } from '../src/lib/login'
import { parseExercises } from '../src/lib/blocks'
import { LOCKED } from '../src/lib/prompt'
import { packs } from '../scripts/vault'
import { d1 } from './d1'

const K = (c: string) => c.repeat(64), O = 'https://majal.test'
let env: Env
const call = async (method: string, path: string, body?: unknown, ck = '', h: Record<string, string> = {}) => {
  const r = await worker.fetch(new Request(`${O}/api/${path}`, { method, headers: { origin: O, ...(body !== undefined && { 'content-type': 'application/json' }), ...(ck && { cookie: ck }), 'cf-connecting-ip': '1.1.1.1', ...h }, body: body === undefined ? undefined : JSON.stringify(body) }), env)
  const t = await r.text(), set = r.headers.get('set-cookie')
  return { s: r.status, set, ck: set?.split(';')[0] ?? '', b: (r.headers.get('content-type')?.includes('ndjson') ? t.trim().split('\n').map((x) => JSON.parse(x)) : JSON.parse(t)) as any }
}
const join = (login: string, role = 'student', name = 'أمين', key = K('a')) => call('POST', 'signup', { login, key, role, name, stream: 'M' })
beforeEach(() => { env = { DB: d1(), ASSETS: { fetch: async () => new Response('app') }, ADMIN_KEY: 'k'.repeat(20) } })

describe('المعرّف وكلمة السر', () => {
  it('يوحد رقم الهاتف الجزائري بكل طرق كتابته', () => {
    for (const x of ['0555 12 34 56', '٠٥٥٥١٢٣٤٥٦', '+213 555 12 34 56', '00213555123456', '213555123456', '+213 0555 123 456']) expect(parseLogin(x), x).toEqual({ kind: 'phone', login: '+213555123456' })
    expect(parseLogin('+33612345678')?.login).toBe('+33612345678')
    for (const x of ['0455123456', '055512345', '12345', '', 'abc', 'a@b', 'a b@c.d', '+213455123456']) expect(parseLogin(x), x).toBeNull()
    expect(parseLogin(' Amine@Mail.DZ ')).toEqual({ kind: 'email', login: 'amine@mail.dz' })
  })
  it('يرفض كلمات السر السهلة', () => {
    for (const x of ['1234567', '12345678', 'aaaaaaaa', '0555123456']) expect(weakPassword(x, '0555123456'), x).toBeTruthy()
    expect(weakPassword('حصان-42-أزرق', '0555123456')).toBeNull()
  })
  it('المفتاح المشتق ثابت، ويتغير بتغير المعرّف', async () => { const a = await stretch('x@y.dz', 'سر طويل 1'); expect(a).toMatch(/^[0-9a-f]{64}$/); expect(await stretch('x@y.dz', 'سر طويل 1')).toBe(a); expect(await stretch('z@y.dz', 'سر طويل 1')).not.toBe(a) })
})
describe('الحساب', () => {
  it('التسجيل والدخول والخروج', async () => {
    const a = await join('0555123456'); expect(a.s).toBe(200); expect(a.b.user).toMatchObject({ kind: 'phone', login: '+213555123456', role: 'student', stream: 'M' }); expect(a.set).toMatch(/HttpOnly; SameSite=Lax; .*Secure/)
    expect(JSON.stringify(a.b)).not.toMatch(/salt|hash/); expect(a.b.recovery).toMatch(/^.{4}-.{4}-.{4}$/)
    expect((await join('+213 555 123 456')).b.error).toBe('exists')
    expect((await call('GET', 'me')).b.user).toBeNull(); expect((await call('GET', 'me', undefined, a.ck)).b.user.name).toBe('أمين')
    const l = await call('POST', 'login', { login: '0555123456', key: K('a') }); expect(l.s).toBe(200)
    await call('POST', 'logout', {}, l.ck); expect((await call('GET', 'me', undefined, l.ck)).b.user).toBeNull(); expect((await call('GET', 'me', undefined, a.ck)).b.user).toBeTruthy()
  })
  it('كلمة سر خاطئة، ثم القفل بعد 8 محاولات حتى بالكلمة الصحيحة', async () => {
    await join('a@b.dz'); for (let i = 0; i < 8; i++) expect((await call('POST', 'login', { login: 'a@b.dz', key: K('b') })).b.error).toBe('wrong')
    expect((await call('POST', 'login', { login: 'a@b.dz', key: K('a') })).b.error).toBe('wait')
    expect((await call('POST', 'login', { login: 'a@b.dz', key: K('a') }, '', { 'cf-connecting-ip': '2.2.2.2' })).s).toBe(200)
    expect((await call('POST', 'login', { login: 'none@b.dz', key: K('a') })).b.error).toBe('wrong')
  })
  it('رمز الاسترجاع يغير كلمة السر مرة واحدة ويغلق الجلسات القديمة', async () => {
    const a = await join('a@b.dz'), rec = a.b.recovery.toLowerCase()
    expect((await call('POST', 'reset', { login: 'a@b.dz', key: K('c'), recovery: 'AAAA' })).b.error).toBe('recovery')
    const r = await call('POST', 'reset', { login: 'a@b.dz', key: K('c'), recovery: rec }); expect(r.s).toBe(200); expect(r.b.recovery).not.toBe(a.b.recovery)
    expect((await call('GET', 'me', undefined, a.ck)).b.user).toBeNull(); expect((await call('POST', 'login', { login: 'a@b.dz', key: K('a') })).s).toBe(401); expect((await call('POST', 'login', { login: 'a@b.dz', key: K('c') })).s).toBe(200)
    expect((await call('POST', 'reset', { login: 'a@b.dz', key: K('d'), recovery: rec })).s).toBe(401)
  })
  it('يرفض الطلب من موقع آخر، والنوع الخاطئ، والحجم الكبير', async () => {
    expect((await call('POST', 'signup', { login: 'a@b.dz', key: K('a'), name: 'أمين' }, '', { origin: 'https://evil.test' })).s).toBe(403)
    expect((await call('POST', 'signup', { login: 'a@b.dz', key: 'x', name: 'أمين' })).s).toBe(400); expect((await call('POST', 'signup', { login: 'a@b.dz', key: K('a'), name: 'أمين', x: 'x'.repeat(3e4) })).s).toBe(413)
    expect((await call('POST', 'login', undefined)).s).toBe(415); expect((await call('GET', 'nope')).s).toBe(404)
    expect(await (await worker.fetch(new Request(`${O}/index.html`), env)).text()).toBe('app')
  })
  it('حفظ التقدم، وحذف الحساب بكل ما يتبعه', async () => {
    const a = await join('a@b.dz'), t = await join('t@b.dz', 'teacher', 'الأستاذة', K('e'))
    expect((await call('GET', 'progress')).s).toBe(401); expect((await call('GET', 'progress', undefined, a.ck)).b).toEqual({})
    await call('PUT', 'progress', { done: { rc: 1 } }, a.ck); expect((await call('GET', 'progress', undefined, a.ck)).b).toEqual({ done: { rc: 1 } }); expect((await call('GET', 'progress', undefined, t.ck)).b).toEqual({})
    const c = (await call('POST', 'classes', { name: '3 ع ت 1' }, t.ck)).b[0]; await call('POST', 'join', { code: c.code }, a.ck)
    expect((await call('DELETE', 'me', { key: K('b') }, a.ck)).s).toBe(401); expect((await call('DELETE', 'me', { key: K('a') }, a.ck)).s).toBe(200)
    expect((await call('GET', 'classes', undefined, t.ck)).b[0].students).toEqual([]); expect((await call('GET', 'me', undefined, a.ck)).b.user).toBeNull(); expect((await join('a@b.dz')).s).toBe(200)
  })
})
describe('الأقسام', () => {
  it('الأستاذ ينشئ قسما ويرى تقدم من انضم إليه فقط', async () => {
    const t = await join('t@b.dz', 'teacher', 'الأستاذ كمال'), t2 = await join('t2@b.dz', 'teacher', 'أستاذ آخر'), a = await join('a@b.dz'), z = await join('z@b.dz', 'student', 'زينب')
    const c = (await call('POST', 'classes', { name: '3 ع ت 1' }, t.ck)).b[0]; expect(c.code).toMatch(/^[2-9A-Z]{6}$/)
    expect((await call('POST', 'classes', { name: 'قسمي' }, a.ck)).b.error).toBe('role'); expect((await call('POST', 'join', { code: c.code }, t2.ck)).b.error).toBe('role'); expect((await call('POST', 'join', { code: 'ZZZZZZ' }, a.ck)).b.error).toBe('class')
    await call('PUT', 'progress', { done: { rc: 1 }, marks: { 'ex-kin-zinc': { m: 0.8, d: '2026-12-25' } }, exams: [{ m: 12 }], cards: { secret: 1 } }, a.ck)
    expect((await call('POST', 'join', { code: ` ${c.code.toLowerCase()} ` }, a.ck)).b[0]).toMatchObject({ name: '3 ع ت 1', teacher: 'الأستاذ كمال' })
    const v = (await call('GET', 'classes', undefined, t.ck)).b[0].students; expect(v).toHaveLength(1); expect(v[0]).toMatchObject({ name: 'أمين', done: { rc: 1 }, marks: { 'ex-kin-zinc': { m: 0.8 } }, exams: [{ m: 12 }] }); expect(JSON.stringify(v)).not.toMatch(/secret|a@b/)
    expect((await call('GET', 'classes', undefined, t2.ck)).b).toEqual([])
    expect((await call('POST', `classes/${c.id}/tasks`, { ref: 'ex-kin-zinc', due: '2027-01-10', note: 'بالوقت' }, t2.ck)).s).toBe(404)
    const k = (await call('POST', `classes/${c.id}/tasks`, { ref: 'ex-kin-zinc', due: '2027-01-10', note: 'بالوقت' }, t.ck)).b[0].tasks[0]
    expect((await call('GET', 'classes', undefined, a.ck)).b[0].tasks[0]).toMatchObject({ ref: 'ex-kin-zinc', note: 'بالوقت' }); expect((await call('GET', 'classes', undefined, z.ck)).b).toEqual([])
    await call('DELETE', `tasks/${k.id}`, undefined, t2.ck); expect((await call('GET', 'classes', undefined, t.ck)).b[0].tasks).toHaveLength(1); expect((await call('DELETE', `tasks/${k.id}`, undefined, t.ck)).b[0].tasks).toEqual([])
    expect((await call('DELETE', `classes/${c.id}`, undefined, t2.ck)).s).toBe(404); expect((await call('DELETE', `classes/${c.id}`, undefined, a.ck)).b).toEqual([]); expect((await call('GET', 'classes', undefined, t.ck)).b[0].students).toEqual([])
    await call('POST', 'join', { code: c.code }, a.ck); expect((await call('DELETE', `classes/${c.id}/members/${v[0].id}`, undefined, t.ck)).b[0].students).toEqual([]); expect((await call('DELETE', `classes/${c.id}`, undefined, t.ck)).b).toEqual([])
  })
})
describe('الاشتراك بالرموز', () => {
  it('صاحب التطبيق يصدر الرموز، وكل رمز يعمل مرة واحدة ويضيف إلى المدة الباقية', async () => {
    const a = await join('a@b.dz'), z = await join('z@b.dz'), auth = { authorization: `Bearer ${env.ADMIN_KEY}` }
    expect((await call('POST', 'admin', { n: 2, days: 30 })).s).toBe(401)
    const { codes, stats } = (await call('POST', 'admin', { n: 2, days: 30 }, '', auth)).b; expect(codes).toHaveLength(2); expect(stats).toMatchObject({ students: 2, teachers: 0, subs: 0, free: 2 })
    const r = await call('POST', 'redeem', { code: codes[0].toLowerCase() }, a.ck); expect(r.b.days).toBe(30); expect(r.b.left).toBe(25); expect(Math.round((r.b.user.until - Date.now()) / 864e5)).toBe(30)
    expect((await call('POST', 'redeem', { code: codes[0] }, z.ck)).b.error).toBe('code'); expect(Math.round(((await call('POST', 'redeem', { code: codes[1] }, a.ck)).b.user.until - Date.now()) / 864e5)).toBe(60)
    for (let i = 0; i < 9; i++) await call('POST', 'redeem', { code: 'x' + i }, z.ck); expect((await call('POST', 'redeem', { code: 'x' }, z.ck)).b.error).toBe('wait')
    env.ADMIN_KEY = 'short'; expect((await call('GET', 'admin', undefined, '', { authorization: 'Bearer short' })).s).toBe(401)
  })
  it('الأسعار ثم طلب الدفع ثم القبول', async () => {
    const h = { authorization: `Bearer ${env.ADMIN_KEY}` }, a = await join('a@b.dz'), z = await join('z@b.dz'), order = (ck: string, o = {}) => call('POST', 'orders', { plan: 0, way: 'rip', ref: 'AB-1234', price: 1000, ...o }, ck)
    expect(a.b.cfg.pay.plans[0].price).toBe(0); expect((await order(a.ck)).b.error).toBe('plan')
    const pay = { plans: [{ t: 'شهر', days: 30, price: 1000 }, { t: 'سنة', days: 300, price: 0 }], name: 'فلان', rip: '00799999001234567890', ccp: '', contact: '', note: '' }
    expect((await call('PUT', 'admin', pay)).s).toBe(401); expect((await call('PUT', 'admin', { ...pay, rip: '007' }, '', h)).b.error).toBe('rip')
    expect((await call('PUT', 'admin', pay, '', h)).b.pay).toEqual(pay); expect((await call('GET', 'me')).b.cfg.pay).toEqual(pay)
    expect((await order('')).s).toBe(401); expect((await order(a.ck, { ref: 'x' })).b.error).toBe('ref')
    for (const o of [{ price: 1 }, { plan: 1, price: 0 }, { plan: 7 }, { way: 'ccp' }, { way: 'toString' }]) expect((await order(a.ck, o)).b.error, JSON.stringify(o)).toBe('plan')
    expect((await order(a.ck)).b).toMatchObject([{ plan: 'شهر', days: 30, price: 1000, way: 'rip', ref: 'AB1234', state: 0 }]); expect((await order(z.ck, { ref: 'ab 1234' })).b.error).toBe('ref-used')
    expect((await call('GET', 'orders', undefined, z.ck)).b).toEqual([]); expect((await call('GET', 'me', undefined, a.ck)).b.user.until).toBe(0)
    const [o] = (await call('GET', 'admin', undefined, '', h)).b.orders; expect(o).toMatchObject({ name: 'أمين', login: 'a@b.dz', state: 0 })
    expect((await call('POST', `admin/${o.id}`, { ok: true }, a.ck)).s).toBe(401); const r = (await call('POST', `admin/${o.id}`, { ok: true }, '', h)).b; expect(r.orders[0].state).toBe(1); expect(r.stats).toMatchObject({ income: 1000, subs: 1 })
    expect((await call('POST', `admin/${o.id}`, { ok: true }, '', h)).b.error).toBe('order'); expect(Math.round(((await call('GET', 'me', undefined, a.ck)).b.user.until - Date.now()) / 864e5)).toBe(30)
    expect((await call('GET', 'orders', undefined, a.ck)).b[0].state).toBe(1); expect((await order(z.ck)).b.error).toBe('ref-used')
  })
  it('طلب مرفوض يُعاد إرساله، والطلبات المعلقة محدودة، وتُحذف مع الحساب', async () => {
    const h = { authorization: `Bearer ${env.ADMIN_KEY}` }, a = await join('a@b.dz'), order = (ref: string) => call('POST', 'orders', { plan: 0, way: 'ccp', ref, price: 500 }, a.ck)
    await call('PUT', 'admin', { plans: [{ t: 'شهر', days: 30, price: 500 }], ccp: '1234567 clé 89' }, '', h)
    await order('111111'); const id = (await call('GET', 'admin', undefined, '', h)).b.orders[0].id; expect((await call('POST', `admin/${id}`, { ok: false }, '', h)).b.orders[0].state).toBe(2); expect((await call('GET', 'me', undefined, a.ck)).b.user.until).toBe(0)
    expect((await order('111111')).s).toBe(200); await order('222222'); expect((await order('333333')).s).toBe(200); expect((await order('444444')).b.error).toBe('orders')
    expect((await call('DELETE', 'me', { login: 'a@b.dz', key: K('a') }, a.ck)).s).toBe(200); expect((await call('GET', 'admin', undefined, '', h)).b.orders).toEqual([])
  })
  it('ملف PDF الذي فيه الحلول للمشترك فقط', async () => {
    const h = { authorization: `Bearer ${env.ADMIN_KEY}` }, a = await join('a@b.dz'), pdf = async (f: string, ck = '') => { const r = await worker.fetch(new Request(`${O}/pdf/${f}`, { headers: { cookie: ck } }), env); return r.headers.get('location') ?? r.text() }
    expect(await pdf('almassar-u1-course.pdf')).toBe('app'); for (const f of ['almassar-u1-exercises.pdf', 'almassar-u1-summary.pdf']) { expect(await pdf(f)).toBe('/#subscribe'); expect(await pdf(f, a.ck)).toBe('/#subscribe') }
    const [code] = (await call('POST', 'admin', { n: 1, days: 30 }, '', h)).b.codes; await call('POST', 'redeem', { code }, a.ck); expect(await pdf('almassar-u1-exercises.pdf', a.ck)).toBe('app')
  })
})
describe('الأستاذ الذكي', () => {
  let srv: Server, seen: any[] = [], mode = 'ok'
  beforeAll(async () => {
    srv = createServer((q, r) => { let s = ''; q.on('data', (c) => (s += c)); q.on('end', () => {
      seen.push({ url: q.url, h: q.headers, b: JSON.parse(s) })
      if (+mode) { r.writeHead(+mode, { 'content-type': 'application/json' }); return r.end(JSON.stringify({ type: 'error', error: { type: 'x', message: 'x' } })) }
      r.writeHead(200, { 'content-type': 'text/event-stream' }); const ev = (type: string, d: object) => r.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...d })}\n\n`)
      ev('message_start', { message: { id: 'm', type: 'message', role: 'assistant', model: 'test-model', content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 100, output_tokens: 1 } } })
      if (mode === 'web' || mode === 'pause') {
        const first = seen.length === 1, stop = mode === 'pause' && first ? 'pause_turn' : 'end_turn'
        ev('content_block_start', { index: 0, content_block: { type: 'server_tool_use', id: 's' + seen.length, name: 'web_search', input: {}, caller: { type: 'direct' } } }); ev('content_block_delta', { index: 0, delta: { type: 'input_json_delta', partial_json: '{"query":"bac 2027"}' } }); ev('content_block_stop', { index: 0 })
        ev('content_block_start', { index: 1, content_block: { type: 'web_search_tool_result', tool_use_id: 's' + seen.length, caller: { type: 'direct' }, content: [{ type: 'web_search_result', url: 'https://www.onec.dz/a', title: 'الديوان', encrypted_content: 'x', page_age: null }, { type: 'web_search_result', url: 'https://b.dz/', title: 'ثان', encrypted_content: 'x', page_age: null }] } }); ev('content_block_stop', { index: 1 })
        if (stop === 'end_turn') { ev('content_block_start', { index: 2, content_block: { type: 'text', text: '', citations: [] } }); ev('content_block_delta', { index: 2, delta: { type: 'text_delta', text: 'الموعد جوان' } }); ev('content_block_delta', { index: 2, delta: { type: 'citations_delta', citation: { type: 'web_search_result_location', url: 'https://b.dz/', title: 'ثان', encrypted_index: 'x', cited_text: 'نص' } } }); ev('content_block_stop', { index: 2 }) }
        ev('message_delta', { delta: { stop_reason: stop, stop_sequence: null }, usage: { input_tokens: 100, output_tokens: 20, server_tool_use: { web_search_requests: 1, web_fetch_requests: 0 } } }); ev('message_stop', {}); return r.end()
      }
      if (mode === 'ok') { ev('content_block_start', { index: 0, content_block: { type: 'text', text: '' } }); for (const t of ['ما قيمة ', '$\\tau$', '؟']) ev('content_block_delta', { index: 0, delta: { type: 'text_delta', text: t } }); ev('content_block_stop', { index: 0 }) }
      if (mode === 'cut') return r.end(); ev('message_delta', { delta: { stop_reason: mode === 'ok' ? 'end_turn' : 'refusal', stop_sequence: null }, usage: { output_tokens: 20 } }); ev('message_stop', {}); r.end() }) })
    await new Promise<void>((f) => srv.listen(0, '127.0.0.1', f))
  })
  afterAll(() => { srv.close() })
  beforeEach(() => { seen = []; mode = 'ok'; vi.spyOn(console, 'error').mockImplementation(() => {}); Object.assign(env, { ANTHROPIC_API_KEY: 'test', AI_MODEL: 'test-model', ANTHROPIC_BASE_URL: `http://127.0.0.1:${(srv.address() as { port: number }).port}`, FREE_MSGS: '2' }) })
  const ask = (ck: string, x: object = {}) => call('POST', 'tutor', { file: 'الدقائق لكل نقطة: 9', msgs: [{ r: 'u', t: 'اشرح لي ثابت الزمن' }], ...x }, ck)
  it('يبث الجواب، ويضع التعليمات في مكانها، ويحسب الحصة', async () => {
    const a = await join('a@b.dz'), r = await ask(a.ck); expect(r.b.slice(0, 3).map((x: any) => x.t).join('')).toBe('ما قيمة $\\tau$؟'); expect(r.b.at(-1)).toEqual({ done: 1, cut: 0, left: 1 })
    expect(seen[0].b).toMatchObject({ model: 'test-model', stream: true, output_config: { effort: 'medium' }, fallbacks: 'default' }); expect(seen[0].b.system[0].text).toContain('أستاذ العلوم الفيزيائية'); expect(seen[0].b.messages[0].content.map((x: any) => x.text)).toEqual(['<ملف>\nالدقائق لكل نقطة: 9\n</ملف>', 'اشرح لي ثابت الزمن']); expect(seen[0].b.tools).toBeUndefined(); expect(JSON.stringify(seen[0].b)).not.toMatch(/أمين|a@b/)
    await ask(a.ck); expect((await ask(a.ck)).b.error).toBe('quota-free'); expect(seen).toHaveLength(2); expect((await call('GET', 'me', undefined, a.ck)).b).toMatchObject({ left: 0, cfg: { ai: true } })
    expect((await call('GET', 'admin', undefined, '', { authorization: `Bearer ${env.ADMIN_KEY}` })).b.days[0]).toMatchObject({ day: today(), n: 2, tin: 200, tout: 40 })
  })
  it('الصورة مع آخر رسالة فقط، وبصيغة مقبولة', async () => {
    const a = await join('a@b.dz'), img = 'data:image/jpeg;base64,AAAA'
    await ask(a.ck, { msgs: [{ r: 'u', t: 'أول', img }, { r: 'a', t: 'نعم' }, { r: 'u', t: '', img }] }); const m = seen[0].b.messages
    expect(m[0].content.at(-1).text).toContain('لم تعد ظاهرة'); expect(m[2].content[0]).toMatchObject({ type: 'image', source: { media_type: 'image/jpeg', data: 'AAAA' } })
    expect((await ask(a.ck, { msgs: [{ r: 'u', t: 'x', img: 'https://x.test/a.png' }] })).b.error).toBe('image'); expect((await ask(a.ck, { msgs: [{ r: 'a', t: 'x' }] })).b.error).toBe('bad')
  })
  it('خطأ المزوّد أو الرفض لا يُنقص الحصة، والسقف اليومي يوقف الجميع', async () => {
    const a = await join('a@b.dz'); for (const [m, e] of [['401', 'ai-setup'], ['400', 'ai-bad'], ['refusal', 'refusal'], ['cut', 'ai-down']]) { mode = m; expect((await ask(a.ck)).b.at(-1).error, m).toBe(e) }
    expect((await call('GET', 'me', undefined, a.ck)).b.left).toBe(2); mode = 'ok'; env.DAY_CAP = '1'; await ask(a.ck); expect((await ask(a.ck)).b.error).toBe('cap'); expect((await call('GET', 'me', undefined, a.ck)).b.left).toBe(1)
    expect((await ask('')).b.error).toBe('login'); env.AI_MODEL = ''; expect((await ask(a.ck)).b.error).toBe('ai-off')
  })
  it('المجانيون لا يوقفون الأستاذ عن المشترك', async () => {
    env.DAY_CAP = '4'; env.FREE_MSGS = '3'; const a = await join('a@b.dz'), c = await join('c@b.dz'), p = await join('p@b.dz'), left = async (x: typeof a) => (await call('GET', 'me', undefined, x.ck)).b.left
    await env.DB.prepare('UPDATE users SET until=? WHERE login=?').bind(Date.now() + 864e5, 'p@b.dz').run()
    for (const x of [a, a]) expect((await ask(x.ck)).s).toBe(200); expect((await ask(c.ck)).b.error).toBe('cap'); expect(await left(c)).toBe(3)
    for (const x of [p, p]) expect((await ask(x.ck)).s).toBe(200); expect((await ask(p.ck)).b.error).toBe('cap')
    env.DAY_CAP = '9'; env.FREE_CAP = '3'; mode = '401'; await ask(c.ck); mode = 'ok'; expect((await ask(c.ck)).s).toBe(200); expect((await ask(c.ck)).b.error).toBe('cap'); expect(await left(c)).toBe(2)
  })
  it('تمرين مقفل: الخادم يضيف حله ويمنع كتابته، ولا يضيف شيئا لتمرين غير موجود', async () => {
    env.VAULT = packs(); env.FREE_MSGS = '9'; const a = await join('a@b.dz'), file = async (x: object) => { seen = []; await ask(a.ck, x); return seen[0].b.messages[0].content[0].text as string }, e = parseExercises(env.VAULT['x/x1'])[0], tail = JSON.stringify(e.steps[3].a).match(/"s":"([^"\\]{6,})/)![1]
    const t = await file({ ex: e.id }); expect(t).toContain('الحل النموذجي للتمرين'); expect(t).toContain(tail); expect(t).toContain(LOCKED); await call('POST', 'open', { k: `ex-${e.id}` }, a.ck); const o = await file({ ex: e.id }); expect(o).toContain(tail); expect(o).not.toContain(LOCKED)
    for (const ex of ['none', '.*', 5, null]) expect(await file({ ex })).not.toContain('الحل النموذجي')
  })
  it('الفقرات مع آخر سؤال، والتعليمات حسب الدور، وما يتكرر يُخزَّن', async () => {
    const a = await join('a@b.dz', 'teacher'); await ask(a.ck, { ctx: '[[lesson-rc/h-3]] ثابت الزمن', msgs: [{ r: 'u', t: 'أول' }, { r: 'a', t: 'جواب [[w1]]' }, { r: 'u', t: 'ثان' }] }); const b = seen[0].b, m = b.messages
    expect(b.system[0].text).toMatch(/^أنت مساعد أستاذ/); expect(m[2].content.at(-1).text).toMatch(/<فقرات>\n\[\[lesson-rc\/h-3\]\] ثابت الزمن\n<\/فقرات>/); expect(m[0].content.at(-1).text).toBe('أول'); expect(m[1].content[0].text).toBe('جواب')
    expect([b.system[0], m[0].content[0], m[1].content[0], m[2].content.at(-1)].map((x) => !!x.cache_control)).toEqual([true, true, true, false])
  })
  it('البحث في الويب: أداة واحدة، ومصادر مرقمة، وعدّاد مستقل', async () => {
    env.FREE_MSGS = '9'; env.WEB_MSGS = '1'; env.SEARCH_DOMAINS = 'https://onec.dz, education.gov.dz'; const a = await join('a@b.dz'); expect((await call('GET', 'me', undefined, a.ck)).b.cfg.web).toBe(1); mode = 'web'; const r = await ask(a.ck, { web: 1 })
    expect(seen[0].b.tools).toEqual([{ type: 'web_search_20260318', name: 'web_search', max_uses: 4, allowed_callers: ['direct'], user_location: { type: 'approximate', timezone: 'Africa/Algiers' }, allowed_domains: ['onec.dz', 'education.gov.dz'] }])
    expect(r.b).toEqual([{ web: 1 }, { web: 2 }, { t: 'الموعد جوان' }, { t: '[[w1]]' }, { src: [{ url: 'https://b.dz/', title: 'ثان' }] }, { done: 1, cut: 0, left: 8 }])
    expect((await ask(a.ck, { web: 1 })).b.error).toBe('web-quota'); expect((await call('GET', 'me', undefined, a.ck)).b.left).toBe(8); expect((await call('GET', 'admin', undefined, '', { authorization: `Bearer ${env.ADMIN_KEY}` })).b.days).toMatchObject([{ day: today(), n: 1, web: 1 }])
    env.WEB_MSGS = '0'; expect((await ask(a.ck, { web: 1 })).b.error).toBe('web-off'); expect((await call('GET', 'me', undefined, a.ck)).b.cfg.web).toBe(0)
  })
  it('بحث توقف في وسطه يُكمَل، وفشله لا يُنقص شيئا', async () => {
    env.FREE_MSGS = '9'; env.WEB_MSGS = '1'; const a = await join('a@b.dz'); mode = '500'; expect((await ask(a.ck, { web: 1 })).b.at(-1).error).toBe('ai-down'); seen = []; mode = 'pause'; const r = await ask(a.ck, { web: 1 })
    expect(seen).toHaveLength(2); expect(seen[1].b.messages.at(-1)).toMatchObject({ role: 'assistant', content: [{ type: 'server_tool_use', input: { query: 'bac 2027' } }, { type: 'web_search_tool_result' }] }); expect(r.b.at(-1)).toEqual({ done: 1, cut: 0, left: 8 })
    expect((await call('GET', 'admin', undefined, '', { authorization: `Bearer ${env.ADMIN_KEY}` })).b.days[0]).toMatchObject({ n: 1, web: 2, tin: 200, tout: 40 })
  })
})
