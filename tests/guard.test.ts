/// <reference types="node" />
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import worker, { type Env } from '../server/index'
import { parseExercises } from '../src/lib/blocks'
import { targets } from '../src/lib/result'
import { packs } from '../scripts/vault'
import { d1 } from './d1'

const PS = packs(), O = 'https://majal.test', K = (c: string) => c.repeat(64), PHONE = 'Mozilla/5.0 (Linux; Android 14; SM-A155F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36', PC = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36 Edg/126.0'
let env: Env, auth: Record<string, string>
/** متصفح واحد: يحتفظ بملفات الارتباط كما يفعل الجهاز */
const device = (ua = PHONE) => {
  const jar = new Map<string, { v: string; path: string }>()
  const call = async (method: string, path: string, body?: unknown, h: Record<string, string> = {}) => {
    const at = path.startsWith('/') ? path : `/api/${path}`, cookie = [...jar].filter(([, c]) => at.startsWith(c.path)).map(([k, c]) => `${k}=${c.v}`).join('; ')
    const r = await worker.fetch(new Request(O + at, { method, headers: { origin: O, 'user-agent': ua, cookie, 'cf-connecting-ip': '1.1.1.1', ...(body !== undefined && { 'content-type': 'application/json' }), ...h }, body: body === undefined ? undefined : JSON.stringify(body) }), env)
    for (const c of r.headers.getSetCookie()) { const [, k, v, p, age] = /^([\w-]+)=([^;]*); Path=([^;]+).*Max-Age=(\d+)/.exec(c)!; if (+age) jar.set(k, { v, path: p }); else jar.delete(k) }
    const t = await r.text(); let b: any = t; try { b = JSON.parse(t) } catch { /* نص عادي */ } return { s: r.status, b, r }
  }
  return { call, jar }
}
type Dev = ReturnType<typeof device>
const signup = (d: Dev, login = 'a@b.dz') => d.call('POST', 'signup', { login, key: K('a'), role: 'student', name: 'أمين', stream: 'M' }), login = (d: Dev, key = K('a')) => d.call('POST', 'login', { login: 'a@b.dz', key }), in_ = async (d: Dev) => !!(await d.call('GET', 'me')).b.user
const subscribe = (who = 'a@b.dz', ms = 30 * 864e5) => env.DB.prepare('UPDATE users SET until=? WHERE login=?').bind(Date.now() + ms, who).run()
beforeEach(() => { env = { DB: d1(), ASSETS: { fetch: async () => new Response('app') }, ADMIN_KEY: 'k'.repeat(20), VAULT: PS }; auth = { authorization: `Bearer ${env.ADMIN_KEY}` } })
afterEach(() => { vi.useRealTimers() })

describe('الحلول لا تخرج إلا لمن له الحق', () => {
  it('الضيف وغير المشترك لا يأخذان أي نص، والمشترك يأخذ كل النصوص كما هي', async () => {
    const d = device(), names = Object.keys(PS); for (const n of names) expect((await d.call('GET', `vault/${n}`)).b, n).toEqual({ error: 'login' })
    await signup(d); for (const n of names) expect((await d.call('GET', `vault/${n}`)).b, n).toEqual({ error: 'locked' }); expect((await d.call('GET', 'vault/one/ex-bac23-mg')).b.error).toBe('locked')
    await subscribe(); for (const n of names) { const x = await d.call('GET', `vault/${n}`); expect(x.s, n).toBe(200); expect(x.r.headers.get('cache-control')).toBe('private, no-store'); expect(x.b === PS[n], n).toBe(true) }
    for (const n of ['', 'x', 'x/none', '../index', 'toString', '__proto__', 'x/x1/y', 'one', 'one/', 'one/ex-none']) expect((await d.call('GET', `vault/${n}`)).s, n).toBe(404)
    await subscribe('a@b.dz', -1); expect((await d.call('GET', `vault/${names[0]}`)).b.error).toBe('locked')
  })
  it('شيء واحد مجانا كل يوم، بحساب الخادم، ولو طُلبت أشياء معا', async () => {
    const d = device(); expect((await d.call('POST', 'open', { k: 'ex-bac23-mg' })).b.error).toBe('login'); expect((await signup(d)).b.open).toEqual([])
    for (const k of ['ex-none', 'x', '', 'ex-bac23', null, { a: 1 }]) expect((await d.call('POST', 'open', { k })).s, String(k)).toBe(404)
    const two = await Promise.all(['ex-bac23-mg', 'ex-bac23-fe', 'idea-1-1-0'].map((k) => d.call('POST', 'open', { k }))); expect(two.map((x) => x.s).sort()).toEqual([200, 403, 403]); const [k] = two.find((x) => x.s === 200)!.b.open
    expect((await d.call('GET', 'me')).b.open).toEqual([k]); expect((await d.call('POST', 'open', { k })).b.open).toEqual([k]); expect((await d.call('GET', `vault/one/${k}`)).s).toBe(200)
    expect((await d.call('POST', 'open', { k: 'ex-bac24-al' })).b.error).toBe('spent'); expect((await d.call('GET', 'vault/one/ex-bac24-al')).b.error).toBe('locked'); expect((await d.call('GET', 'vault/x/x1')).b.error).toBe('locked')
    const z = device(); await signup(z, 'z@b.dz'); expect((await z.call('GET', `vault/one/${k}`)).b.error).toBe('locked')
    vi.useFakeTimers({ now: Date.now() + 864e5, toFake: ['Date'] }); expect((await d.call('GET', `vault/one/${k}`)).b.error).toBe('locked'); expect((await d.call('GET', 'me')).b.open).toEqual([]); expect((await d.call('POST', 'open', { k: 'app-1-live-kinetics' })).b.open).toEqual(['app-1-live-kinetics'])
  })
  it('ما يُفتح مجانا يصل كاملا: التمرين بحله، والفكرة بشرحها', async () => {
    const d = device(); await signup(d); await d.call('POST', 'open', { k: 'ex-bac23-mg' }); const it = (await d.call('GET', 'vault/one/ex-bac23-mg')).b
    expect(parseExercises(it.x)).toEqual(parseExercises(PS['x/x1']).filter((e) => e.id === 'bac23-mg')); const z = device(); await signup(z, 'z@b.dz'); await z.call('POST', 'open', { k: 'idea-1-1-0' }); expect((await z.call('GET', 'vault/one/idea-1-1-0')).b).toMatchObject({ ideas: [[1, expect.stringContaining('جدول التقدم'), 0]], t: expect.stringMatching(/^@i 1\.1\n/) })
  })
  it('يصحح الجواب العددي دون أن يقول القيمة', async () => {
    const d = device(), e = parseExercises(PS['x/x1'])[0], i = e.steps.findIndex((_, j) => targets(e, j).length), t = targets(e, i)[0], ask = (v: unknown, id = e.id, n = i) => d.call('POST', 'check', { id, i: n, v })
    expect((await ask([t.v])).b).toEqual({ r: ['ok'] }); const bad = await ask([t.v * 7.3]); expect(bad.b.r[0]).not.toBe('ok'); expect(JSON.stringify(bad.b)).toMatch(/^\{"r":\["[a-z]+"\]\}$/); expect((await ask([null])).b).toEqual({ r: [null] }); expect((await ask('x')).b).toEqual({ r: [null] })
    expect((await ask([1], 'none')).s).toBe(404); expect((await ask([1], e.id, 99)).s).toBe(404); expect((await ask([1], e.id, -1)).s).toBe(404)
  })
  it('ملف الحلول PDF يفتح للمشترك من رابطه المباشر', async () => {
    const d = device(), pdf = async () => { const x = await d.call('GET', '/pdf/almassar-u1-exercises.pdf'); return x.r.headers.get('location') ?? x.b }; await signup(d); expect(await pdf()).toBe('/#subscribe'); await subscribe(); expect(await pdf()).toBe('app')
  })
})
describe('الحساب على جهازين', () => {
  it('الجهاز الثالث يُخرج أقدم جهاز استُعمل، والجهاز نفسه لا يُحسب مرتين', async () => {
    const [a, b, c] = [device(), device(PC), device()]; await signup(a); vi.useFakeTimers({ now: Date.now() + 1000, toFake: ['Date'] }); await login(b); expect([await in_(a), await in_(b)]).toEqual([true, true])
    for (let i = 0; i < 3; i++) { vi.setSystemTime(Date.now() + 1000); expect((await login(b)).s).toBe(200) } expect([await in_(a), await in_(b)]).toEqual([true, true])
    vi.setSystemTime(Date.now() + 1000); await login(c); expect([await in_(a), await in_(b), await in_(c)]).toEqual([false, true, true]); await subscribe(); expect((await a.call('GET', 'vault/x/x1')).b.error).toBe('login'); expect((await c.call('GET', 'vault/x/x1')).s).toBe(200)
    env.DEVICES = '1'; vi.setSystemTime(Date.now() + 1000); await login(a); expect([await in_(a), await in_(b), await in_(c)]).toEqual([true, false, false]); expect((await a.call('GET', 'me')).b.cfg.dev).toBe(1)
  })
  it('من يستعمل جهازه كل يوم يبقى فيه، ولو دخل منه قبل الآخرين', async () => {
    const [a, b, c] = [device(), device(PC), device()]; await signup(a); vi.useFakeTimers({ now: Date.now() + 1000, toFake: ['Date'] }); await login(b); vi.setSystemTime(Date.now() + 2 * 864e5); expect(await in_(a)).toBe(true); vi.setSystemTime(Date.now() + 1000); await login(c); expect([await in_(a), await in_(b), await in_(c)]).toEqual([true, false, true])
    for (let i = 0; i < 5; i++) { vi.setSystemTime(Date.now() + 20 * 864e5); expect(await in_(a), `بعد ${20 * (i + 1)} يوما`).toBe(true) } expect(await in_(c)).toBe(false)
  })
  it('صاحب الحساب يرى أجهزته ويُخرج واحدا منها', async () => {
    const [a, b] = [device(), device(PC)]; expect((await a.call('GET', 'devices')).b.error).toBe('login'); await signup(a); await login(b); const xs = (await a.call('GET', 'devices')).b; expect(xs.map((x: any) => [x.name, x.here])).toEqual([['متصفح Chrome على هاتف Android', 1], ['متصفح Edge على حاسوب Windows', 0]]); expect(JSON.stringify(xs)).not.toMatch(/token|[0-9a-f]{20}/)
    const z = device(); await signup(z, 'z@b.dz'); await z.call('DELETE', `devices/${xs[1].id}`); expect(await in_(b)).toBe(true); expect((await a.call('DELETE', `devices/${xs[1].id}`)).b).toHaveLength(1); expect([await in_(a), await in_(b)]).toEqual([true, false])
  })
  it('حساب يُوزَّع على أجهزة كثيرة يتوقف، والأجهزة المعروفة تبقى تدخل، وبعد شهر تُقبل أجهزة جديدة', async () => {
    const ds = Array.from({ length: 7 }, () => device()); await signup(ds[0]); for (const d of ds.slice(1, 6)) expect((await login(d)).s).toBe(200); expect((await login(ds[6])).b.error).toBe('devices'); expect((await login(ds[0])).s).toBe(200)
    vi.useFakeTimers({ now: Date.now() + 31 * 864e5, toFake: ['Date'] }); expect((await login(ds[6])).s).toBe(200)
  })
  it('الخروج ثم الدخول من نفس الجهاز، وكلمة سر جديدة تُخرج كل الأجهزة', async () => {
    const [a, b] = [device(), device(PC)], { recovery } = (await signup(a)).b; await login(b); await a.call('POST', 'logout', {}); expect([await in_(a), await in_(b)]).toEqual([false, true]); for (let i = 0; i < 9; i++) { await login(a); await a.call('POST', 'logout', {}) } expect((await login(a)).s).toBe(200)
    expect((await a.call('POST', 'reset', { login: 'a@b.dz', key: K('c'), recovery })).s).toBe(200); expect([await in_(a), await in_(b)]).toEqual([true, false]); expect((await login(b)).b.error).toBe('wrong')
  })
})
describe('صاحب التطبيق يساعد صاحب الحساب', () => {
  const own = (path: string, b: unknown) => device(PC).call('POST', `admin/${path}`, b, auth)
  it('يبحث بالاسم أو البريد أو الهاتف بأي كتابة، والصفحة بمفتاحها فقط', async () => {
    await signup(device(), '0555123456'); await signup(device(), 'amine_x@mail.dz'); const find = async (x: string) => (await own('find', { q: x })).b.users.map((u: any) => u.login)
    for (const x of ['0555123456', '0555 12 34 56', '+213 555 123456', '00213555123456', '5551234']) expect(await find(x), x).toEqual(['+213555123456']); expect(await find('AMINE_x')).toEqual(['amine_x@mail.dz']); expect(await find('أمين')).toHaveLength(2); for (const x of ['', 'x', '%%', '__', '0000000', 'zzz']) expect(await find(x), x).toEqual([])
    expect(JSON.stringify((await own('find', { q: 'أمين' })).b)).not.toMatch(/salt|hash|"rec"|token/)
    const d = device(); await signup(d, 'z@b.dz'); await subscribe('z@b.dz'); for (const h of [{}, { authorization: 'Bearer x' }]) for (const p of ['find', 'user']) expect((await d.call('POST', `admin/${p}`, { q: 'أمين' }, h as Record<string, string>)).b.error).toBe('admin')
  })
  it('يصدر رمز استرجاع جديدا يعمل مرة واحدة، والقديم يتوقف', async () => {
    const a = device(), old = (await signup(a)).b.recovery, [u] = (await own('find', { q: 'a@b.dz' })).b.users, { recovery } = (await own('user', { id: u.id, act: 'code' })).b; expect(recovery).toMatch(/^.{4}-.{4}-.{4}$/); expect(await in_(a)).toBe(true)
    const d = device(), reset = (r: string) => d.call('POST', 'reset', { login: 'a@b.dz', key: K('d'), recovery: r }); expect((await reset(old)).b.error).toBe('recovery'); const r = await reset(recovery); expect(r.s).toBe(200); expect(r.b.recovery).not.toBe(recovery); expect((await reset(recovery)).b.error).toBe('recovery'); expect((await login(device(), K('d'))).s).toBe(200)
  })
  it('يضيف أياما ويوقف الاشتراك ويُخرج الأجهزة', async () => {
    const a = device(); await signup(a); const [u] = (await own('find', { q: 'a@b.dz' })).b.users, act = async (b: object) => own('user', { id: u.id, ...b }), left = async () => Math.round(((await a.call('GET', 'me')).b.user.until - Date.now()) / 864e5)
    expect(u).toMatchObject({ name: 'أمين', until: 0, devs: 1, ref: null }); expect((await act({ act: 'days', days: 30 })).b.users[0].until).toBeGreaterThan(Date.now()); expect(await left()).toBe(30); await act({ act: 'days', days: 15 }); expect(await left()).toBe(45); expect((await a.call('GET', 'vault/p/1')).s).toBe(200)
    await act({ act: 'stop' }); expect((await a.call('GET', 'vault/p/1')).b.error).toBe('locked'); for (const b of [{ act: 'days' }, { act: 'days', days: 'x' }, { act: 'x' }, {}]) expect((await act(b)).s, JSON.stringify(b)).toBe(400); expect((await own('user', { id: 'x', act: 'stop' })).s).toBe(404)
    for (let i = 0; i < 5; i++) await login(device()); expect((await login(device())).b.error).toBe('devices'); expect((await act({ act: 'out' })).b.users[0].devs).toBe(0); expect(await in_(a)).toBe(false); expect((await login(device())).s).toBe(200)
  })
})
