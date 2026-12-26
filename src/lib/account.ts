/** الحساب: الدخول، والاشتراك، وحفظ التقدم في الخادم. النسخ المنشورة دون خادم تعمل كضيف */
import { useSyncExternalStore } from 'react'
import { parseLogin, stretch } from './login'
import { PAY, type Order, type Pay } from './pay'
import { get, merge, reset, set, synced, tidy, watch, type State } from './store'

/** npm run build:server يفعّل الحسابات. النسخ الأخرى لا تطلب كلمة سر أبدا */
export const SERVER = import.meta.env.MODE === 'server'
export type Role = 'student' | 'teacher'
export interface User { id: string; kind: 'email' | 'phone'; login: string; role: Role; name: string; stream: State['stream']; until: number }
interface Me { user: User | null; left: number; cfg: { ai: boolean; free: number; sub: number; plan: string; /** أسئلة البحث في الويب لكل يوم، 0 إذا كان مغلقا */ web: number; pay: Pay }; recovery?: string; days?: number }
export interface Acc { state: 'wait' | 'guest' | 'in' | 'offline'; user: User | null; left: number; cfg: Me['cfg']; recovery?: string }
let acc: Acc = { state: SERVER ? 'wait' : 'guest', user: null, left: 0, cfg: { ai: false, free: 3, sub: 25, plan: '', web: 0, pay: PAY } }
const subs = new Set<() => void>()
const put = (p: Partial<Acc>) => { acc = { ...acc, ...p }; subs.forEach((f) => f()) }
export const account = () => acc
export const useAccount = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => acc)
export const setLeft = (left: number) => put({ left })
export const isSub = (u: User | null) => !!u && u.until > Date.now()

export class ApiError extends Error { constructor(public code: string) { super(code) } }
const TEXT: Record<string, string> = {
  net: 'لا يوجد اتصال بالخادم. تحقق من الإنترنت ثم أعد المحاولة.', login: 'انتهت الجلسة. سجّل الدخول من جديد.', 'login-form': 'اكتب بريدا صحيحا، أو رقم هاتف مثل 0555 12 34 56.',
  wrong: 'البريد أو الرقم أو كلمة السر غير صحيح.', exists: 'يوجد حساب بهذا البريد أو الرقم. اختر «دخول».', wait: 'محاولات كثيرة. انتظر ربع ساعة ثم أعد المحاولة.', recovery: 'رمز الاسترجاع لا يطابق هذا الحساب.', name: 'اكتب اسما من حرفين على الأقل.',
  code: 'هذا الرمز غير صحيح أو استُعمل من قبل.', ref: 'اكتب رقم العملية كما يظهر في الوصل: 4 خانات أو أكثر.', 'ref-used': 'رقم العملية هذا أُرسل من قبل. تأكد منه، أو انتظر مراجعة طلبك.', orders: 'عندك طلبات تنتظر المراجعة. انتظر الرد عليها أولا.', plan: 'هذا العرض تغيّر. أعد فتح الصفحة واختر من جديد.', order: 'هذا الطلب عولج من قبل.', rip: 'رقم RIP يتكون من 20 رقما. راجعه رقما رقما.', ccp: 'رقم الحساب البريدي قصير. راجعه مع المفتاح.', contact: 'اكتب رابطا يبدأ بـ https:// أو رقم هاتف.', class: 'لا يوجد قسم بهذا الرمز. تأكد منه مع أستاذك.', full: 'القسم ممتلئ (60 تلميذا).', many: 'بلغت الحد الأقصى. احذف ما لا تحتاجه أولا.', role: 'هذه الصفحة لا تخص نوع حسابك.', admin: 'مفتاح الإدارة غير صحيح.',
  quota: 'أنهيت رسائل اليوم. تتجدد عند منتصف الليل.', 'quota-free': 'أنهيت الرسائل المجانية لهذا اليوم. تتجدد عند منتصف الليل، والاشتراك يعطيك رسائل أكثر.', cap: 'الأستاذ الذكي مشغول جدا اليوم. عد غدا، وتابع تدريبك في التمارين.',
  'web-quota': 'أنهيت أسئلة البحث في الويب لهذا اليوم. أطفئ زر الويب وأعد السؤال: يجيبك الأستاذ من محتوى التطبيق.', 'web-off': 'البحث في الويب غير متاح هنا. أطفئ زر الويب وأعد السؤال.', 'ai-off': 'الأستاذ الذكي غير مفعّل في هذا الخادم بعد.', 'ai-setup': 'إعداد الأستاذ الذكي ناقص في الخادم. أخبر صاحب التطبيق.', busy: 'الأستاذ يجيب عن أسئلة كثيرة الآن. أعد المحاولة بعد دقيقة.', 'ai-bad': 'لم يُقبل هذا السؤال. اختصره أو غيّر الصورة.', 'ai-down': 'انقطع الاتصال بالأستاذ. أعد المحاولة.', refusal: 'اعتذر الأستاذ عن هذا السؤال. اكتبه بصيغة أخرى قريبة من الدرس.', image: 'الصورة غير صالحة. استعمل صورة JPEG أو PNG.', big: 'الرسالة كبيرة جدا.',
}
export const say = (e: unknown) => TEXT[e instanceof ApiError ? e.code : ''] ?? 'حدث خطأ غير متوقع. أعد المحاولة.'

export async function api<T = Me>(method: string, path: string, body?: unknown, more: RequestInit = {}): Promise<T> {
  let r: Response
  try { r = await fetch(`/api/${path}`, { method, credentials: 'same-origin', ...more, headers: { ...(body !== undefined && { 'content-type': 'application/json' }), ...more.headers }, body: body === undefined ? undefined : JSON.stringify(body) }) } catch { throw new ApiError('net') }
  const d = await r.json().catch(() => null)
  if (!r.ok) { const c = d?.error ?? 'server'; if (c === 'login' && acc.user) put({ user: null, state: 'guest' }); throw new ApiError(c) }
  return d as T
}

let sent = '', timer: ReturnType<typeof setTimeout> | undefined
async function push(keepalive = false) {
  const s = get(); if (!acc.user || s.owner !== acc.user.id) return
  const j = JSON.stringify(synced(s)); if (j === sent) return
  await api('PUT', 'progress', synced(s), { keepalive: keepalive && j.length < 60_000 }); sent = j
}
const later = () => { clearTimeout(timer); timer = setTimeout(() => push().catch(() => { /* نعيد عند أول تغيير أو عودة الاتصال */ }), 2500) }
/** تقدم الضيف على هذا الجهاز يُضاف إلى حسابه، وتقدم شخص آخر لا يختلط به */
async function enter(m: Me) {
  const u = m.user!, far = tidy(await api<unknown>('GET', 'progress')), s = get()
  if (s.owner && s.owner !== u.id) wipe()
  set({ ...merge(synced(get()), far), owner: u.id, role: u.role, name: u.name, sub: u.until, seen: 1 })
  put({ state: 'in', user: u, left: m.left, cfg: m.cfg, recovery: m.recovery }); sent = ''; await push().catch(() => {})
}
const leaving = new Set<() => void>()
/** ما يجب محوه من الجهاز عند الخروج */
export const onLeave = (f: () => void) => { leaving.add(f) }
function wipe() { leaving.forEach((f) => f()); reset() }

const key = async (raw: string, pw: string) => { const l = parseLogin(raw); if (!l) throw new ApiError('login-form'); return { login: l.login, key: await stretch(l.login, pw) } }
export const signIn = async (raw: string, pw: string) => enter(await api('POST', 'login', await key(raw, pw)))
export const signUp = async (raw: string, pw: string, x: { role: Role; name: string; stream: State['stream'] }) => { set({ stream: x.stream }); await enter(await api('POST', 'signup', { ...(await key(raw, pw)), ...x })) }
export const recover = async (raw: string, pw: string, recovery: string) => enter(await api('POST', 'reset', { ...(await key(raw, pw)), recovery }))
export const signOut = async () => { await push().catch(() => {}); await api('POST', 'logout', {}); wipe(); put({ state: 'guest', user: null, left: 0 }) }
export const remove = async (pw: string) => { await api('DELETE', 'me', await key(acc.user!.login, pw)); wipe(); put({ state: 'guest', user: null, left: 0 }) }
export const rename = async (name: string) => { const m = await api('PATCH', 'me', { name }); set({ name: m.user!.name }); put({ user: m.user }) }
export const redeem = async (code: string) => { const m = await api('POST', 'redeem', { code }); set({ sub: m.user!.until }); put({ user: m.user, left: m.left }); return m.days! }
/** بعد إرسال الدفع: هل قُبل الطلب؟ وهل تغيرت العروض؟ */
export const refresh = async () => { const m = await api('GET', 'me'); if (m.user && acc.user) { set({ sub: m.user.until }); put({ user: m.user, left: m.left, cfg: m.cfg }) } else put({ cfg: m.cfg }) }
export const orders = (body?: { plan: number; way: string; ref: string; price: number }) => api<Order[]>(body ? 'POST' : 'GET', 'orders', body)
export const savedCode = () => put({ recovery: undefined })

async function boot() {
  try { const m = await api('GET', 'me'); put({ cfg: m.cfg }); if (m.user) await enter(m); else put({ state: 'guest', user: null }) } catch { put({ state: 'offline' }) }
}
if (SERVER && typeof document !== 'undefined') {
  boot(); watch(later)
  addEventListener('online', () => (acc.user ? push().catch(() => {}) : boot()))
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') push(true).catch(() => {}) })
}

export interface Task { id: string; ref: string; note: string; due: string }
export interface Pupil { id: string; name: string; stream: State['stream']; at: number; done: State['done']; quiz: State['quiz']; marks: State['marks']; exams: State['exams'] }
export interface Class { id: string; name: string; code?: string; teacher?: string; tasks: Task[]; students?: Pupil[] }
const neat = (cs: Class[]) => cs.map((c) => ({ ...c, students: c.students?.map((p) => { const { done = {}, quiz = {}, marks = {}, exams = [], stream = 'SE' } = tidy(p); return { id: p.id, name: p.name, at: p.at, stream, done, quiz, marks, exams } }) }))
export const classes = async (method = 'GET', path = 'classes', body?: unknown) => neat(await api<Class[]>(method, path, body))
