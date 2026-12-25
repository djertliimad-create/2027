/// <reference types="node" />
import { createServer, type Server } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import worker, { today, type Env, type Stmt } from '../server/index'
import { parseLogin, stretch, weakPassword } from '../src/lib/login'

/** قاعدة D1 فوق SQLite المدمجة في Node */
const d1 = (db = new DatabaseSync(':memory:')): Env['DB'] => {
  const stmt = (s: string, v: unknown[] = []): Stmt & { go(): unknown } => ({
    bind: (...x) => stmt(s, x), go: () => db.prepare(s).run(...(v as [])),
    first: async <T,>() => ((db.prepare(s).get(...(v as [])) as T) ?? null), all: async <T,>() => ({ results: db.prepare(s).all(...(v as [])) as T[] }),
    run: async () => ({ meta: { changes: Number(db.prepare(s).run(...(v as [])).changes) } }),
  })
  return { prepare: (s) => stmt(s), batch: async (xs) => { db.exec('BEGIN'); try { const r = xs.map((x) => (x as ReturnType<typeof stmt>).go()); db.exec('COMMIT'); return r } catch (e) { db.exec('ROLLBACK'); throw e } } }
}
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
})
describe('الأستاذ الذكي', () => {
  let srv: Server, seen: any[] = [], mode = 'ok'
  beforeAll(async () => {
    srv = createServer((q, r) => { let s = ''; q.on('data', (c) => (s += c)); q.on('end', () => {
      seen.push({ url: q.url, h: q.headers, b: JSON.parse(s) })
      if (+mode) { r.writeHead(+mode, { 'content-type': 'application/json' }); return r.end(JSON.stringify({ type: 'error', error: { type: 'x', message: 'x' } })) }
      r.writeHead(200, { 'content-type': 'text/event-stream' }); const ev = (type: string, d: object) => r.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...d })}\n\n`)
      ev('message_start', { message: { id: 'm', type: 'message', role: 'assistant', model: 'test-model', content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 100, output_tokens: 1 } } })
      if (mode === 'ok') { ev('content_block_start', { index: 0, content_block: { type: 'text', text: '' } }); for (const t of ['ما قيمة ', '$\\tau$', '؟']) ev('content_block_delta', { index: 0, delta: { type: 'text_delta', text: t } }); ev('content_block_stop', { index: 0 }) }
      if (mode === 'cut') return r.end(); ev('message_delta', { delta: { stop_reason: mode === 'ok' ? 'end_turn' : 'refusal', stop_sequence: null }, usage: { output_tokens: 20 } }); ev('message_stop', {}); r.end() }) })
    await new Promise<void>((f) => srv.listen(0, '127.0.0.1', f))
  })
  afterAll(() => { srv.close() })
  beforeEach(() => { seen = []; mode = 'ok'; vi.spyOn(console, 'error').mockImplementation(() => {}); Object.assign(env, { ANTHROPIC_API_KEY: 'test', AI_MODEL: 'test-model', ANTHROPIC_BASE_URL: `http://127.0.0.1:${(srv.address() as { port: number }).port}`, FREE_MSGS: '2' }) })
  const ask = (ck: string, x: object = {}) => call('POST', 'tutor', { file: 'الدقائق لكل نقطة: 9', msgs: [{ r: 'u', t: 'اشرح لي ثابت الزمن' }], ...x }, ck)
  it('يبث الجواب، ويضع التعليمات في مكانها، ويحسب الحصة', async () => {
    const a = await join('a@b.dz'), r = await ask(a.ck); expect(r.b.slice(0, 3).map((x: any) => x.t).join('')).toBe('ما قيمة $\\tau$؟'); expect(r.b.at(-1)).toEqual({ done: 1, cut: 0, left: 1 })
    expect(seen[0].b).toMatchObject({ model: 'test-model', stream: true, output_config: { effort: 'medium' }, fallbacks: 'default' }); expect(seen[0].b.system).toContain('أستاذ العلوم الفيزيائية'); expect(seen[0].b.messages[0].content).toMatch(/<ملف>\nالدقائق لكل نقطة: 9\n<\/ملف>\n\nاشرح/); expect(JSON.stringify(seen[0].b)).not.toMatch(/أمين|a@b/)
    await ask(a.ck); expect((await ask(a.ck)).b.error).toBe('quota-free'); expect(seen).toHaveLength(2); expect((await call('GET', 'me', undefined, a.ck)).b).toMatchObject({ left: 0, cfg: { ai: true } })
    expect((await call('GET', 'admin', undefined, '', { authorization: `Bearer ${env.ADMIN_KEY}` })).b.days[0]).toMatchObject({ day: today(), n: 2, tin: 200, tout: 40 })
  })
  it('الصورة مع آخر رسالة فقط، وبصيغة مقبولة', async () => {
    const a = await join('a@b.dz'), img = 'data:image/jpeg;base64,AAAA'
    await ask(a.ck, { msgs: [{ r: 'u', t: 'أول', img }, { r: 'a', t: 'نعم' }, { r: 'u', t: '', img }] }); const m = seen[0].b.messages
    expect(m[0].content).toContain('لم تعد ظاهرة'); expect(m[2].content[0]).toMatchObject({ type: 'image', source: { media_type: 'image/jpeg', data: 'AAAA' } })
    expect((await ask(a.ck, { msgs: [{ r: 'u', t: 'x', img: 'https://x.test/a.png' }] })).b.error).toBe('image'); expect((await ask(a.ck, { msgs: [{ r: 'a', t: 'x' }] })).b.error).toBe('bad')
  })
  it('خطأ المزوّد أو الرفض لا يُنقص الحصة، والسقف اليومي يوقف الجميع', async () => {
    const a = await join('a@b.dz'); for (const [m, e] of [['401', 'ai-setup'], ['400', 'ai-bad'], ['refusal', 'refusal'], ['cut', 'ai-down']]) { mode = m; expect((await ask(a.ck)).b.at(-1).error, m).toBe(e) }
    expect((await call('GET', 'me', undefined, a.ck)).b.left).toBe(2); mode = 'ok'; env.DAY_CAP = '1'; await ask(a.ck); expect((await ask(a.ck)).b.error).toBe('cap'); expect((await call('GET', 'me', undefined, a.ck)).b.left).toBe(1)
    expect((await ask('')).b.error).toBe('login'); env.AI_MODEL = ''; expect((await ask(a.ck)).b.error).toBe('ai-off')
  })
})
