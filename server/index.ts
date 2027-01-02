/** خادم المسار الصحيح: Cloudflare Worker مع قاعدة D1. يقدم التطبيق نفسه، والحسابات والأقسام والاشتراك تحت /api */
import { parseLogin, hex } from '../src/lib/login'
import { badPay, cleanRef, tidyPay, ways, type Pay, type Way } from '../src/lib/pay'
import { tutor } from './tutor'

export interface Stmt { bind(...v: unknown[]): Stmt; first<T>(): Promise<T | null>; all<T>(): Promise<{ results: T[] }>; run(): Promise<{ meta: { changes: number } }> }
export interface Env {
  DB: { prepare(q: string): Stmt; batch(s: Stmt[]): Promise<unknown[]> }
  ASSETS: { fetch(r: Request): Promise<Response> }
  ANTHROPIC_API_KEY?: string; ANTHROPIC_BASE_URL?: string; AI_MODEL?: string; AI_EFFORT?: string
  /** مفتاح صاحب التطبيق لإصدار رموز الاشتراك: 16 حرفا على الأقل */ ADMIN_KEY?: string
  FREE_MSGS?: string; SUB_MSGS?: string; /** أسئلة البحث في الويب لكل حساب في اليوم، 0 يغلقه */ WEB_MSGS?: string; /** مواقع يُسمح بالبحث فيها وحدها، بينها فاصلة */ SEARCH_DOMAINS?: string; /** سقف كل رسائل اليوم لكل الناس: يحمي فاتورتك */ DAY_CAP?: string; /** نصيب المجانيين من هذا السقف، حتى يبقى الباقي للمشتركين. الافتراضي نصفه */ FREE_CAP?: string
  /** ملاحظة تحت الأسعار. الأسعار وأرقام الحسابات نفسها تُكتب في صفحة #admin */ PLAN_TEXT?: string
}
export class Fail extends Error { constructor(public status: number, public code: string) { super(code) } }
export interface User { id: string; kind: string; login: string; role: 'student' | 'teacher'; name: string; stream: string; until: number }
interface Row extends User { salt: string; hash: string; rec: string }

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, kind TEXT NOT NULL, login TEXT NOT NULL UNIQUE, role TEXT NOT NULL, name TEXT NOT NULL, stream TEXT NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL, rec TEXT NOT NULL, until INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user TEXT NOT NULL, exp INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user)`,
  `CREATE TABLE IF NOT EXISTS progress(user TEXT PRIMARY KEY, json TEXT NOT NULL, at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS classes(id TEXT PRIMARY KEY, teacher TEXT NOT NULL, name TEXT NOT NULL, code TEXT NOT NULL UNIQUE, created INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS classes_teacher ON classes(teacher)`,
  `CREATE TABLE IF NOT EXISTS members(class TEXT NOT NULL, user TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY(class, user))`,
  `CREATE INDEX IF NOT EXISTS members_user ON members(user)`,
  `CREATE TABLE IF NOT EXISTS tasks(id TEXT PRIMARY KEY, class TEXT NOT NULL, ref TEXT NOT NULL, note TEXT NOT NULL, due TEXT NOT NULL, created INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS tasks_class ON tasks(class)`,
  `CREATE TABLE IF NOT EXISTS codes(code TEXT PRIMARY KEY, days INTEGER NOT NULL, used_by TEXT, used_at INTEGER, created INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY, v TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY, user TEXT NOT NULL, plan TEXT NOT NULL, days INTEGER NOT NULL, price INTEGER NOT NULL, way TEXT NOT NULL, ref TEXT NOT NULL, state INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL, done INTEGER)`,
  `CREATE INDEX IF NOT EXISTS orders_user ON orders(user, at)`,
  `CREATE INDEX IF NOT EXISTS orders_state ON orders(state, at)`,
  // وصل واحد لطلب واحد، إلا إذا رُفض الطلب الأول
  `CREATE UNIQUE INDEX IF NOT EXISTS orders_ref ON orders(way, ref) WHERE state<2`,
  `CREATE TABLE IF NOT EXISTS usage(user TEXT NOT NULL, day TEXT NOT NULL, n INTEGER NOT NULL, tin INTEGER NOT NULL DEFAULT 0, tout INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(user, day))`,
  `CREATE TABLE IF NOT EXISTS tries(k TEXT PRIMARY KEY, n INTEGER NOT NULL, exp INTEGER NOT NULL)`,
]
const ready = new WeakMap<object, Promise<unknown>>()
/** الجداول تُنشأ وحدها عند أول طلب */
const ensure = (e: Env) => { let p = ready.get(e.DB); if (!p) { p = e.DB.batch(SCHEMA.map((s) => e.DB.prepare(s))).catch((x) => { ready.delete(e.DB); throw x }); ready.set(e.DB, p) } return p }
export const q = (e: Env, s: string, ...v: unknown[]) => e.DB.prepare(s).bind(...v)

const DAY = 864e5, SESSION = 60 * DAY
/** يوم الجزائر: UTC+1 طوال السنة */
export const today = (t = Date.now()) => new Date(t + 36e5).toISOString().slice(0, 10)
const json = (d: unknown, status = 200, h: Record<string, string> = {}) => new Response(JSON.stringify(d), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...h } })
const sha = async (s: string) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))
const rnd = (n: number) => hex(crypto.getRandomValues(new Uint8Array(n)))
/** 31 رمزا دون ما يتشابه عند الكتابة: لا 0 ولا O، لا 1 ولا I ولا L */
const ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', word = (n: number) => { let s = ''; while (s.length < n) for (const b of crypto.getRandomValues(new Uint8Array(n * 2))) if (b < 248 && s.length < n) s += ABC[b % 31]; return s }
const dashed = (s: string) => s.replace(/(.{4})(?=.)/g, '$1-'), clean = (s: unknown) => String(s ?? '').toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 40)
const same = (a: string, b: string) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ (b.charCodeAt(i) || 0); return !d }
const text = (v: unknown, max: number) => String(v ?? '').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').trim().slice(0, max)
const hashOf = (salt: string, key: string) => sha(`${salt}:${key}`)
export const int = (v: string | undefined, d: number) => { const n = Number(v); return v && Number.isFinite(n) && n >= 0 ? Math.floor(n) : d }

export async function body<T = Record<string, unknown>>(r: Request, max = 20_000): Promise<T> {
  if (!/^application\/json/.test(r.headers.get('content-type') ?? '')) throw new Fail(415, 'bad')
  if (Number(r.headers.get('content-length') ?? 0) > max) throw new Fail(413, 'big')
  const s = await r.text(); if (s.length > max) throw new Fail(413, 'big')
  try { const v = JSON.parse(s); if (v && typeof v === 'object' && !Array.isArray(v)) return v } catch { /* أدناه */ }
  throw new Fail(400, 'bad')
}
/** محاولات محدودة في نافذة زمنية. hit يحسب المحاولة، ويرفض إذا بلغت الحد */
async function limit(e: Env, k: string, max: number, mins: number, hit = true) {
  const now = Date.now(), r = await q(e, 'SELECT n FROM tries WHERE k=? AND exp>?', k, now).first<{ n: number }>()
  if ((r?.n ?? 0) >= max) throw new Fail(429, 'wait')
  if (hit) await q(e, 'INSERT INTO tries(k,n,exp) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=CASE WHEN exp>? THEN n+1 ELSE 1 END, exp=CASE WHEN exp>? THEN exp ELSE excluded.exp END', k, now + mins * 6e4, now, now).run()
}
const cookie = (r: Request) => r.headers.get('cookie')?.match(/(?:^|;\s*)majal=([0-9a-f]{64})/)?.[1]
const setCookie = (u: URL, v: string, age: number) => ({ 'set-cookie': `majal=${v}; Path=/api; HttpOnly; SameSite=Lax; Max-Age=${age}${u.protocol === 'https:' ? '; Secure' : ''}` })
async function session(e: Env, u: URL, id: string) {
  const t = rnd(32), now = Date.now()
  await e.DB.batch([q(e, 'INSERT INTO sessions(token,user,exp) VALUES(?,?,?)', await sha(t), id, now + SESSION), q(e, 'DELETE FROM sessions WHERE exp<?', now), q(e, 'DELETE FROM tries WHERE exp<?', now)])
  return setCookie(u, t, SESSION / 1000)
}
export async function who(r: Request, e: Env): Promise<User | null> {
  const t = cookie(r); if (!t) return null
  return q(e, 'SELECT u.id,u.kind,u.login,u.role,u.name,u.stream,u.until FROM sessions s JOIN users u ON u.id=s.user WHERE s.token=? AND s.exp>?', await sha(t), Date.now()).first<User>()
}
const must = async (r: Request, e: Env, role?: User['role']) => { const u = await who(r, e); if (!u) throw new Fail(401, 'login'); if (role && u.role !== role) throw new Fail(403, 'role'); return u }
export const quota = (e: Env, u: User) => (u.until > Date.now() ? int(e.SUB_MSGS, 25) : int(e.FREE_MSGS, 3))
const show = ({ id, kind, login, role, name, stream, until }: User) => ({ id, kind, login, role, name, stream, until })
const STREAM = ['SE', 'M', 'TM'], KEY = /^[0-9a-f]{64}$/
const login = (b: Record<string, unknown>) => { const l = parseLogin(text(b.login, 160)); if (!l) throw new Fail(400, 'login-form'); if (!KEY.test(String(b.key))) throw new Fail(400, 'bad'); return { ...l, key: String(b.key) } }

const payOf = async (e: Env): Promise<Pay> => { const r = await q(e, "SELECT v FROM settings WHERE k='pay'").first<{ v: string }>(); try { return tidyPay(r && JSON.parse(r.v)) } catch { return tidyPay(null) } }
const ordersOf = async (e: Env, id: string) => (await q(e, 'SELECT id,plan,days,price,way,ref,state,at FROM orders WHERE user=? ORDER BY at DESC LIMIT 10', id).all()).results

async function me(e: Env, u: User | null) {
  const [used, pay] = await Promise.all([u ? q(e, 'SELECT n FROM usage WHERE user=? AND day=?', u.id, today()).first<{ n: number }>() : null, payOf(e)])
  return { user: u && show(u), left: u ? Math.max(0, quota(e, u) - (used?.n ?? 0)) : 0, cfg: { ai: !!(e.ANTHROPIC_API_KEY && e.AI_MODEL), free: int(e.FREE_MSGS, 3), sub: int(e.SUB_MSGS, 25), plan: e.PLAN_TEXT?.slice(0, 600) ?? '', web: e.ANTHROPIC_API_KEY && e.AI_MODEL ? int(e.WEB_MSGS, 3) : 0, pay } }
}
async function classes(e: Env, u: User) {
  if (u.role === 'teacher') {
    const [c, m, t] = await Promise.all([
      q(e, 'SELECT id,name,code FROM classes WHERE teacher=? ORDER BY created', u.id).all<{ id: string; name: string; code: string }>(),
      q(e, "SELECT m.class,u.id,u.name,COALESCE(json_extract(p.json,'$.stream'),u.stream) stream,p.at,json_extract(p.json,'$.done') done,json_extract(p.json,'$.quiz') quiz,json_extract(p.json,'$.marks') marks,json_extract(p.json,'$.exams') exams FROM classes c JOIN members m ON m.class=c.id JOIN users u ON u.id=m.user LEFT JOIN progress p ON p.user=u.id WHERE c.teacher=? ORDER BY u.name", u.id).all<Record<string, string>>(),
      q(e, 'SELECT t.id,t.class,t.ref,t.note,t.due FROM tasks t JOIN classes c ON c.id=t.class WHERE c.teacher=? ORDER BY t.due', u.id).all<{ class: string }>()])
    const o = (s?: string) => { try { return JSON.parse(s || '{}') } catch { return {} } }
    return c.results.map((x) => ({ ...x, tasks: t.results.filter((y) => y.class === x.id), students: m.results.filter((y) => y.class === x.id).map((y) => ({ id: y.id, name: y.name, stream: y.stream, at: y.at ?? 0, done: o(y.done), quiz: o(y.quiz), marks: o(y.marks), exams: y.exams ? o(y.exams) : [] })) }))
  }
  const c = await q(e, 'SELECT c.id,c.name,u.name teacher FROM members m JOIN classes c ON c.id=m.class JOIN users u ON u.id=c.teacher WHERE m.user=? ORDER BY m.at', u.id).all<{ id: string }>()
  const t = await q(e, 'SELECT t.id,t.class,t.ref,t.note,t.due FROM tasks t JOIN members m ON m.class=t.class WHERE m.user=? ORDER BY t.due', u.id).all<{ class: string }>()
  return c.results.map((x) => ({ ...x, tasks: t.results.filter((y) => y.class === x.id) }))
}
const count = async (e: Env, s: string, ...v: unknown[]) => (await q(e, s, ...v).first<{ n: number }>())?.n ?? 0
const own = async (e: Env, u: User, id: string) => { if (!(await q(e, 'SELECT id FROM classes WHERE id=? AND teacher=?', id, u.id).first())) throw new Fail(404, 'none') }
const wipe = (e: Env, id: string) => [
  q(e, 'DELETE FROM members WHERE user=? OR class IN (SELECT id FROM classes WHERE teacher=?)', id, id), q(e, 'DELETE FROM tasks WHERE class IN (SELECT id FROM classes WHERE teacher=?)', id), q(e, 'DELETE FROM classes WHERE teacher=?', id),
  ...['sessions', 'progress', 'usage', 'orders'].map((t) => q(e, `DELETE FROM ${t} WHERE user=?`, id)), q(e, 'UPDATE codes SET used_by=? WHERE used_by=?', 'deleted', id), q(e, 'DELETE FROM users WHERE id=?', id)]

async function api(r: Request, e: Env, u: URL): Promise<Response> {
  const path = u.pathname.slice(5).split('/'), m = r.method, at = `${m} ${path[0]}`, ip = r.headers.get('cf-connecting-ip') ?? 'local'
  // طلبات التغيير تأتي من صفحات التطبيق نفسه فقط
  if (m !== 'GET') { const o = r.headers.get('origin'); if ((o && o !== u.origin) || r.headers.get('sec-fetch-site') === 'cross-site') throw new Fail(403, 'origin') }
  await ensure(e)
  switch (path.length === 1 ? at : `${m} ${path[0]}/${path.length > 2 ? path[2] || '-' : 'x'}`) {
    case 'GET me': return json(await me(e, await who(r, e)))
    case 'POST signup': {
      const b = await body(r), l = login(b), role = b.role === 'teacher' ? 'teacher' : 'student', name = text(b.name, 40), stream = STREAM.includes(String(b.stream)) ? String(b.stream) : 'SE'
      if (name.length < 2) throw new Fail(400, 'name')
      await limit(e, `up:${ip}`, 20, 60)
      if (await q(e, 'SELECT id FROM users WHERE login=?', l.login).first()) throw new Fail(409, 'exists')
      const id = rnd(12), salt = rnd(16), rec = word(12)
      await q(e, 'INSERT INTO users(id,kind,login,role,name,stream,salt,hash,rec,created) VALUES(?,?,?,?,?,?,?,?,?,?)', id, l.kind, l.login, role, name, stream, salt, await hashOf(salt, l.key), await hashOf(salt, rec), Date.now()).run()
      return json({ ...(await me(e, { id, kind: l.kind, login: l.login, role, name, stream, until: 0 })), recovery: dashed(rec) }, 200, await session(e, u, id))
    }
    case 'POST login': {
      const l = login(await body(r)), ks = [`in:${l.login}:${ip}`, `in:${l.login}`, `ip:${ip}`]
      await Promise.all([limit(e, ks[0], 8, 15, false), limit(e, ks[1], 40, 60, false), limit(e, ks[2], 60, 15, false)])
      const x = await q(e, 'SELECT * FROM users WHERE login=?', l.login).first<Row>()
      if (!same(await hashOf(x?.salt ?? 'none', l.key), x?.hash ?? '')) { await Promise.all([limit(e, ks[0], 99, 15), limit(e, ks[1], 99, 60), limit(e, ks[2], 99, 15)]); throw new Fail(401, 'wrong') }
      return json(await me(e, x), 200, await session(e, u, x!.id))
    }
    case 'POST reset': {
      const b = await body(r), l = login(b); await Promise.all([limit(e, `re:${l.login}`, 6, 60), limit(e, `ri:${ip}`, 20, 60)])
      const x = await q(e, 'SELECT * FROM users WHERE login=?', l.login).first<Row>()
      if (!same(await hashOf(x?.salt ?? 'none', clean(b.recovery)), x?.rec ?? '')) throw new Fail(401, 'recovery')
      const salt = rnd(16), rec = word(12)
      await e.DB.batch([q(e, 'UPDATE users SET salt=?,hash=?,rec=? WHERE id=?', salt, await hashOf(salt, l.key), await hashOf(salt, rec), x!.id), q(e, 'DELETE FROM sessions WHERE user=?', x!.id), q(e, 'DELETE FROM tries WHERE k=?', `in:${l.login}`)])
      return json({ ...(await me(e, x)), recovery: dashed(rec) }, 200, await session(e, u, x!.id))
    }
    case 'POST logout': { const t = cookie(r); if (t) await q(e, 'DELETE FROM sessions WHERE token=?', await sha(t)).run(); return json({ ok: 1 }, 200, setCookie(u, '', 0)) }
    case 'PATCH me': {
      const x = await must(r, e), b = await body(r), name = b.name === undefined ? x.name : text(b.name, 40), stream = STREAM.includes(String(b.stream)) ? String(b.stream) : x.stream
      if (name.length < 2) throw new Fail(400, 'name')
      await q(e, 'UPDATE users SET name=?,stream=? WHERE id=?', name, stream, x.id).run(); return json(await me(e, { ...x, name, stream }))
    }
    case 'DELETE me': {
      const x = await must(r, e), b = await body(r); await limit(e, `del:${x.id}`, 8, 15)
      const s = await q(e, 'SELECT salt,hash FROM users WHERE id=?', x.id).first<Row>()
      if (!same(await hashOf(s!.salt, String(b.key)), s!.hash)) throw new Fail(401, 'wrong')
      await e.DB.batch(wipe(e, x.id)); return json({ ok: 1 }, 200, setCookie(u, '', 0))
    }
    case 'GET progress': { const x = await must(r, e), p = await q(e, 'SELECT json FROM progress WHERE user=?', x.id).first<{ json: string }>(); return new Response(p?.json ?? '{}', { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } }) }
    case 'PUT progress': { const x = await must(r, e), b = await body(r, 250_000); await q(e, 'INSERT INTO progress(user,json,at) VALUES(?,?,?) ON CONFLICT(user) DO UPDATE SET json=excluded.json, at=excluded.at', x.id, JSON.stringify(b), Date.now()).run(); return json({ ok: 1 }) }
    case 'POST redeem': {
      const x = await must(r, e), b = await body(r); await limit(e, `code:${x.id}`, 10, 60)
      const c = await q(e, 'UPDATE codes SET used_by=?,used_at=? WHERE code=? AND used_by IS NULL RETURNING days', x.id, Date.now(), await sha(clean(b.code))).first<{ days: number }>()
      if (!c) throw new Fail(404, 'code')
      await q(e, 'UPDATE users SET until=MAX(until,?)+? WHERE id=?', Date.now(), c.days * DAY, x.id).run()
      return json({ ...(await me(e, await who(r, e))), days: c.days })
    }
    // طلب اشتراك: يدفع خارج التطبيق ثم يرسل رقم العملية، وصاحب التطبيق يقارنه بحسابه
    case 'GET orders': return json(await ordersOf(e, (await must(r, e)).id))
    case 'POST orders': {
      const x = await must(r, e), b = await body(r), pay = await payOf(e), p = pay.plans[Number(b.plan)], way = String(b.way) as Way, ref = cleanRef(b.ref)
      if (!p?.price || p.price !== b.price || !ways(pay).includes(way)) throw new Fail(409, 'plan')
      if (!ref) throw new Fail(400, 'ref')
      await limit(e, `pay:${x.id}`, 8, 60)
      if ((await count(e, 'SELECT COUNT(*) n FROM orders WHERE user=? AND state=0', x.id)) >= 3) throw new Fail(400, 'orders')
      const done = await q(e, 'INSERT OR IGNORE INTO orders(id,user,plan,days,price,way,ref,at) VALUES(?,?,?,?,?,?,?,?)', rnd(8), x.id, p.t, p.days, p.price, way, ref, Date.now()).run()
      if (!done.meta.changes) throw new Fail(409, 'ref-used')
      return json(await ordersOf(e, x.id))
    }
    case 'GET classes': return json(await classes(e, await must(r, e)))
    case 'POST classes': {
      const x = await must(r, e, 'teacher'), name = text((await body(r)).name, 40); if (name.length < 2) throw new Fail(400, 'name')
      if ((await count(e, 'SELECT COUNT(*) n FROM classes WHERE teacher=?', x.id)) >= 20) throw new Fail(400, 'many')
      await q(e, 'INSERT INTO classes(id,teacher,name,code,created) VALUES(?,?,?,?,?)', rnd(8), x.id, name, word(6), Date.now()).run(); return json(await classes(e, x))
    }
    case 'POST join': {
      const x = await must(r, e, 'student'), b = await body(r); await limit(e, `join:${x.id}`, 15, 60)
      const c = await q(e, 'SELECT id FROM classes WHERE code=?', clean(b.code)).first<{ id: string }>(); if (!c) throw new Fail(404, 'class')
      if ((await count(e, 'SELECT COUNT(*) n FROM members WHERE class=?', c.id)) >= 60) throw new Fail(400, 'full')
      await q(e, 'INSERT OR IGNORE INTO members(class,user,at) VALUES(?,?,?)', c.id, x.id, Date.now()).run(); return json(await classes(e, x))
    }
    // التلميذ يغادر القسم، والأستاذ يحذفه
    case 'DELETE classes/x': {
      const x = await must(r, e), id = path[1]
      if (x.role === 'student') await q(e, 'DELETE FROM members WHERE class=? AND user=?', id, x.id).run()
      else { await own(e, x, id); await e.DB.batch(['members', 'tasks'].map((t) => q(e, `DELETE FROM ${t} WHERE class=?`, id)).concat(q(e, 'DELETE FROM classes WHERE id=?', id))) }
      return json(await classes(e, x))
    }
    case 'DELETE classes/members': { const x = await must(r, e, 'teacher'); await own(e, x, path[1]); await q(e, 'DELETE FROM members WHERE class=? AND user=?', path[1], path[3] ?? '').run(); return json(await classes(e, x)) }
    case 'POST classes/tasks': {
      const x = await must(r, e, 'teacher'), b = await body(r), ref = String(b.ref), due = String(b.due); await own(e, x, path[1])
      if (!/^(ex|lesson)-[a-z0-9-]{1,40}$/.test(ref) || !/^\d{4}-\d\d-\d\d$/.test(due)) throw new Fail(400, 'bad')
      if ((await count(e, 'SELECT COUNT(*) n FROM tasks WHERE class=?', path[1])) >= 100) throw new Fail(400, 'many')
      await q(e, 'INSERT INTO tasks(id,class,ref,note,due,created) VALUES(?,?,?,?,?,?)', rnd(8), path[1], ref, text(b.note, 160), due, Date.now()).run(); return json(await classes(e, x))
    }
    case 'DELETE tasks/x': { const x = await must(r, e, 'teacher'); await q(e, 'DELETE FROM tasks WHERE id=? AND class IN (SELECT id FROM classes WHERE teacher=?)', path[1], x.id).run(); return json(await classes(e, x)) }
    case 'POST tutor': return tutor(r, e, await must(r, e))
    case 'GET admin': case 'POST admin': case 'PUT admin': case 'POST admin/x': {
      await limit(e, `ad:${ip}`, 10, 15, false)
      if (!e.ADMIN_KEY || e.ADMIN_KEY.length < 16 || !same(await sha(r.headers.get('authorization')?.replace(/^Bearer /, '') ?? ''), await sha(e.ADMIN_KEY))) { await limit(e, `ad:${ip}`, 99, 15); throw new Fail(401, 'admin') }
      let codes: string[] = []
      if (m === 'PUT') { const p = tidyPay(await body(r)), x = badPay(p); if (x) throw new Fail(400, x); await q(e, "INSERT INTO settings(k,v) VALUES('pay',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", JSON.stringify(p)).run() }
      else if (path.length > 1) {
        const ok = (await body(r)).ok === true, o = await q(e, 'UPDATE orders SET state=?,done=? WHERE id=? AND state=0 RETURNING user,days', ok ? 1 : 2, Date.now(), path[1]).first<{ user: string; days: number }>()
        if (!o) throw new Fail(404, 'order')
        if (ok) await q(e, 'UPDATE users SET until=MAX(until,?)+? WHERE id=?', Date.now(), o.days * DAY, o.user).run()
      } else if (m === 'POST') {
        const b = await body(r), n = Math.min(100, Math.max(1, Math.floor(Number(b.n)) || 1)), days = Math.min(400, Math.max(1, Math.floor(Number(b.days)) || 30))
        codes = Array.from({ length: n }, () => word(12))
        await e.DB.batch(await Promise.all(codes.map(async (c) => q(e, 'INSERT INTO codes(code,days,created) VALUES(?,?,?)', await sha(c), days, Date.now()))))
      }
      const s = await q(e, "SELECT (SELECT COUNT(*) FROM users WHERE role='student') students,(SELECT COUNT(*) FROM users WHERE role='teacher') teachers,(SELECT COUNT(*) FROM users WHERE until>?) subs,(SELECT COUNT(*) FROM codes WHERE used_by IS NULL) free,(SELECT COALESCE(SUM(price),0) FROM orders WHERE state=1 AND done>?) income", Date.now(), Date.now() - 30 * DAY).first()
      const os = await q(e, 'SELECT o.id,o.plan,o.days,o.price,o.way,o.ref,o.state,o.at,u.name,u.login FROM orders o JOIN users u ON u.id=o.user ORDER BY o.state>0, CASE WHEN o.state=0 THEN o.at ELSE -o.done END LIMIT 120').all()
      const d = await q(e, "SELECT u.day,u.n,u.tin,u.tout,COALESCE(w.n,0) web FROM usage u LEFT JOIN usage w ON w.user='*' AND w.day='w'||u.day WHERE u.user='*' AND u.day NOT LIKE 'w%' ORDER BY u.day DESC LIMIT 14").all()
      return json({ codes: codes.map(dashed), stats: s, days: d.results, orders: os.results, pay: await payOf(e) })
    }
  }
  throw new Fail(404, 'none')
}
/** ملفات PDF التي فيها الحلول والأفكار: للمشترك فقط. ملف الدرس مفتوح */
const PAID = /^\/pdf\/.*-(summary|exercises)\.pdf$/i
export default {
  async fetch(r: Request, e: Env): Promise<Response> {
    const u = new URL(r.url)
    if (!u.pathname.startsWith('/api/') && !PAID.test(u.pathname)) return e.ASSETS.fetch(r)
    try {
      if (!PAID.test(u.pathname)) return await api(r, e, u)
      const x = await who(r, e); return x && x.until > Date.now() ? e.ASSETS.fetch(r) : new Response(null, { status: 302, headers: { location: '/#subscribe', 'cache-control': 'no-store' } })
    } catch (x) {
      if (x instanceof Fail) return json({ error: x.code }, x.status)
      console.error(x); return json({ error: 'server' }, 500)
    }
  },
}
