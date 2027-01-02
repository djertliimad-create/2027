/** الخزنة: في نسخة الخادم لا توجد الحلول والأفكار في ملفات التطبيق. المشترك يأخذ نصوصها من الخادم وتبقى في جهازه للعمل دون إنترنت، وغيره يأخذ ما فتحه مجانا اليوم فقط */
import { ApiError, SERVER, account, isSub, lost, onLeave, poke, watchAccount } from './account'
import { day } from './store'
import type { Item } from './strip'

declare const __PACKS__: Record<string, string> | undefined
/** أسماء النصوص وبصماتها. فارغة في النسخ التي لا خادم لها: كل شيء فيها داخل ملفاتها */
export const PACKS: Record<string, string> = typeof __PACKS__ === 'undefined' ? {} : __PACKS__

/** ما وصل: x/x1 نص كامل، one/ex-… شيء واحد مفتوح اليوم. ومن يريد كل ما يصل يسجل نفسه */
const got = new Map<string, string>(), takers = new Set<(name: string, raw: string) => void>()
export const take = (f: (name: string, raw: string) => void) => { takers.add(f); got.forEach((raw, name) => f(name, raw)) }
const feed = (name: string, raw: string) => { got.set(name, raw); takers.forEach((f) => f(name, raw)) }
export const item = (raw: string) => JSON.parse(raw) as Item

// ---- الجهاز ----
const BOX = 'majal-vault'
const box = async () => { try { return await caches.open(BOX) } catch { return null } }
/** ينظف ما تغير نصه، وما فُتح مجانا في يوم مضى. ومن انتهى اشتراكه لا تبقى عنده النصوص الكاملة */
async function sweep(sub: boolean) { const c = await box(); for (const r of (await c?.keys().catch(() => [])) ?? []) { const u = new URL(r.url), n = u.pathname.replace('/api/vault/', ''), v = u.searchParams.get('v'); if (n.startsWith('one/') ? v !== day() : !sub || PACKS[n] !== v) await c!.delete(r) } }
async function grab(name: string, v: string) {
  const url = `/api/vault/${name}?v=${v}`, c = await box(), old = await c?.match(url).catch(() => undefined); if (old) return old.text()
  let r: Response; try { r = await fetch(url, { credentials: 'same-origin' }) } catch { throw new ApiError('net') }
  if (!r.ok) throw new ApiError((await r.json().catch(() => null))?.error ?? 'server')
  await c?.put(url, r.clone()).catch(() => { /* لا مكان في الجهاز: يُطلب في كل مرة */ }); return r.text()
}

// ---- الوعود ----
const kept = new Map<string, Promise<void>>(), weak = new Set<string>()
/** وعد واحد لكل مفتاح. status تقرؤها React: ما وصل يُعرض فورا دون انتظار */
const hold = (k: string, f: () => Promise<void>) => { let p = kept.get(k) as (Promise<void> & { status?: string }) | undefined; if (!p) { p = f(); kept.set(k, p); p.then(() => { p!.status = 'fulfilled' }, () => kept.delete(k)) } return p as Promise<void> }
/** نص كامل للمشترك */
export const pack = (name: string) => hold(`p:${name}`, async () => feed(name, await grab(name, PACKS[name])))
/** شيء واحد فُتح مجانا اليوم */
export const single = (k: string) => hold(`i:${day()}:${k}`, async () => feed(`one/${k}`, await grab(`one/${k}`, day())))
/** لم يصل: تظهر ملاحظة مكان الحل، ونعيد المحاولة عند رجوع الاتصال أو بعد قليل */
const again = () => { weak.forEach((k) => kept.delete(k)); weak.clear(); poke() }
const failed = (k: string, e: unknown) => { weak.add(k); setTimeout(() => { if (weak.delete(k)) kept.delete(k) }, 20_000); if (e instanceof ApiError && (e.code === 'login' || e.code === 'locked')) lost() }

/** ما وراء القفل k. لا يُرفض أبدا. أفكار الوحدة تصل للمشترك معا، فلها وعد واحد */
export const need = (k: string, sub: boolean): Promise<void> => { const w = sub && !/^ex-|-live-/.test(k) ? k.split('-', 2).join('-') : k, key = `n:${sub ? 'all' : day()}:${w}`; return hold(key, async () => { const m = await import('./load'); try { await m.unlock(w, sub) } catch (e) { await m.missing(w); failed(key, e) } }) }
/** شرح الأستاذ للتمارين والأفكار */
export const needTalks = (): Promise<void> => hold('talks', async () => { try { await Promise.all(Object.keys(PACKS).filter((n) => n.startsWith('t/')).map(pack)) } catch (e) { failed('talks', e) } })
let full = false
/** هل وصل كل شيء؟ الباحث يبني فهرسه من جديد عندها */
export const allHere = () => full
/** كل النصوص: للبحث والطباعة وأدوات الأستاذ، وللعمل دون إنترنت */
export const needAll = (): Promise<void> => hold('all', async () => { const m = await import('./load'); try { const xs = Object.keys(PACKS); await Promise.all([0, 1, 2, 3].map(async (i) => { for (let j = i; j < xs.length; j += 4) await pack(xs[j]) })); await m.allParts(); full = true } catch (e) { failed('all', e) } })

if (SERVER && typeof window !== 'undefined') {
  let was = ''
  watchAccount(() => {
    const { user, state } = account(); if (state === 'wait' || state === 'offline') return
    const now = user ? `${user.id}:${isSub(user)}` : ''; if (now === was) return; was = now
    sweep(isSub(user)).catch(() => {})
    // المشترك يجهز كل النصوص في جهازه حين يهدأ: تعمل بعدها دون إنترنت
    if (isSub(user) && !(navigator as { connection?: { saveData?: boolean } }).connection?.saveData) setTimeout(() => { if (isSub(account().user)) needAll() }, 6000)
  })
  addEventListener('online', again)
  onLeave(() => { got.clear(); kept.clear(); weak.clear(); full = false; try { caches.delete(BOX).catch(() => {}) } catch { /* لا مخزن في هذا المتصفح */ } })
}
