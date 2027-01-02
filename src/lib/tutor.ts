/** المحادثة مع الأستاذ الذكي: عبر خادم التطبيق، أو عبر Claude عند فتح المعاينة داخله */
import { useSyncExternalStore } from 'react'
import { ApiError, SERVER, account, onLeave, setLeft } from './account'
import { recheck } from './evaltex'
import { compose, quote, systemFor, type Msg, type Source } from './prompt'
import { canOpen, subscribed } from './free'
import { get } from './store'
import { need, needAll } from './vault'

type Sample = (input: string | { role: 'user' | 'assistant'; content: string }[], o: { onText?: (x: { text: string; delta: string }) => void; signal?: AbortSignal; modelTier?: 'default' | 'complex'; cache?: boolean; images?: Blob[]; webSearch?: boolean }) => Promise<{ text: string; truncated: boolean; sources?: Source[] }>
type WithLimits = Sample & { limits?: () => Promise<{ images?: unknown; webSearch?: unknown }> }
declare global { interface Window { claude?: { use(name: string): Promise<unknown> } } }
let sample: Sample | null | undefined = typeof window !== 'undefined' && !SERVER && window.claude?.use ? undefined : null
/** wait: نسأل المعاينة إن كانت تسمح. login: يلزم حساب. none: لا أستاذ في هذه النسخة */
export type Engine = 'server' | 'sample' | 'wait' | 'login' | 'none'
export function engine(): Engine {
  if (!SERVER) return sample ? 'sample' : sample === undefined ? 'wait' : 'none'
  const a = account(); return a.state === 'wait' ? 'wait' : a.user ? (a.cfg.ai ? 'server' : 'none') : a.cfg.ai || a.state === 'offline' ? 'login' : 'none'
}

export interface Chat { msgs: Msg[]; busy?: boolean; /** يبحث في الويب الآن */ web?: boolean; err?: string; at: number }
const KEY = 'majal:chat', KEEP = 12
let chats: Record<string, Chat> = {}
try { for (const [k, v] of Object.entries(JSON.parse(localStorage.getItem(KEY) || '{}') as Record<string, Chat>)) if (Array.isArray(v?.msgs)) chats[k] = { msgs: v.msgs, at: v.at ?? 0 } } catch { /* نبدأ محادثة جديدة */ }
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())
const none: Chat = { msgs: [], at: 0 }
export const useChat = (ref: string) => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => chats[ref] ?? none)
const patch = (ref: string, p: Partial<Chat>) => { chats = { ...chats, [ref]: { ...(chats[ref] ?? none), ...p } }; emit() }
/** لا نحفظ الصور في الجهاز: تكفي علامة على مكانها */
const save = () => { try { const xs = Object.entries(chats).filter(([, c]) => c.msgs.length).sort((a, b) => b[1].at - a[1].at).slice(0, KEEP).map(([k, c]) => [k, { at: c.at, msgs: c.msgs.slice(-40).map((m) => (m.img ? { ...m, img: 'x' } : m)) }]); localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(xs))) } catch { /* دون حفظ */ } }
export const recent = () => Object.entries(chats).filter(([, c]) => c.msgs.length).sort((a, b) => b[1].at - a[1].at).map(([k]) => k)
const live = new Map<string, AbortController>()
export const stop = (ref: string) => live.get(ref)?.abort()
export const clear = (ref: string) => { stop(ref); const { [ref]: _, ...rest } = chats; chats = rest; save(); emit() }
onLeave(() => { live.forEach((c) => c.abort()); chats = {}; save(); emit() })
let pics = SERVER, net = false
/** هل يقرأ الأستاذ صور الإجابات هنا */
export const canSee = () => pics
/** هل يستطيع البحث في الويب هنا */
export const canWeb = () => (SERVER ? account().cfg.web > 0 : net)
if (sample === undefined) window.claude!.use('sample').then(async (f) => { if (typeof f !== 'function') { sample = null; return } const l = await (f as WithLimits).limits?.().catch(() => null); pics = !!l?.images; net = !!l?.webSearch; sample = f as Sample }).catch(() => { sample = null }).finally(emit)
export const useEngine = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), engine)

interface Call { /** تمرين حله مقفل هنا: الخادم يضيف حله بنفسه */ ex?: string; file: string; ctx: string; web: boolean; msgs: Msg[]; put: (t: string) => void; signal: AbortSignal; seek: (on: boolean) => void }
/** روابط الويب فقط، دون تكرار */
const links = (xs: unknown): Source[] => { const out = new Map<string, Source>(); for (const x of Array.isArray(xs) ? xs : []) { try { const u = new URL(String(x?.url)); if (/^https?:$/.test(u.protocol) && !out.has(u.href)) out.set(u.href, { url: u.href, title: String(x.title ?? '').slice(0, 160).trim() || u.hostname }) } catch { /* ليس رابطا */ } } return [...out.values()].slice(0, 8) }
async function viaServer({ ex, file, ctx, web, msgs, put, signal, seek }: Call): Promise<Source[]> {
  // الصورة المرسلة هي صورة آخر رسالة فقط
  const body = JSON.stringify({ ex, file, ctx, web: web ? 1 : 0, msgs: msgs.slice(-20).map(({ r, t, img }, i, a) => ({ r, t, ...(img && { img: i < a.length - 1 ? 'x' : img }) })) })
  let r: Response
  try { r = await fetch('/api/tutor', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body, signal }) } catch (e) { if (signal.aborted) throw e; throw new ApiError('net') }
  if (!r.ok || !r.body) throw new ApiError((await r.json().catch(() => null))?.error ?? 'ai-down')
  const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', text = '', end = false, src: Source[] = []
  for (;;) {
    const { done, value } = await rd.read().catch((e) => { if (signal.aborted) throw e; throw new ApiError('ai-down') })
    buf += done ? dec.decode() : dec.decode(value, { stream: true })
    for (let i; (i = buf.indexOf('\n')) >= 0; buf = buf.slice(i + 1)) {
      const x = JSON.parse(buf.slice(0, i) || '{}')
      if (x.t) put((text += x.t)); if (x.web) seek(x.web === 1); if (x.src) src = links(x.src); if (x.error) throw new ApiError(x.error)
      if (x.done) { end = true; setLeft(x.left); if (x.cut) put(text + CUT) }
    }
    if (done) { if (!end) throw new ApiError('ai-down'); return src }
  }
}
const blob = (u: string) => { const b = atob(u.slice(u.indexOf(',') + 1)); return new Blob([Uint8Array.from(b, (c) => c.charCodeAt(0))], { type: 'image/jpeg' }) }
const CUT = '\n\nانقطع الجواب لطوله. اكتب «أكمل» لأواصل.'
async function viaSample({ file, ctx, web, msgs, put, signal, seek }: Call): Promise<Source[]> {
  const m = compose(file, msgs, ctx); m[0].content = `${systemFor(get().role)}\n\n${m[0].content}`; if (web) seek(true)
  const pic = msgs.at(-1)?.img, images = pic?.startsWith('data:') && pics ? [blob(pic)] : undefined
  try { const r = await sample!(m, { ...(images && { images }), ...(web && { webSearch: true }), onText: (x) => put(x.text), signal, modelTier: 'complex', cache: false }); put(r.text + (r.truncated ? CUT : '')); return links(r.sources) } catch (e) {
    if (signal.aborted) throw e
    const c = (e as { code?: string })?.code; if (c === 'not_granted') { sample = null; emit() } if (c === 'web_search_unavailable') { net = false; emit(); throw new ApiError('web-off') }
    throw new ApiError(c === 'rate_limited' ? 'busy' : 'ai-down')
  }
}
/** ما أعاد التطبيق حسابه في الجواب */
export const verify = (t: string) => { try { return recheck(t.replace(/\\\(([\s\S]*?)\\\)/g, '$$$1$$').replace(/\\\[([\s\S]*?)\\\]/g, '$$$$$1$$$$')) } catch { return { n: 0, bad: [] } } }
/** يرسل رسالة التلميذ ويكتب الجواب قطعة قطعة. text فارغ يعني إعادة المحاولة */
export async function ask(ref: string, text: string, img?: string, web = false) {
  const c = chats[ref] ?? none, e = engine(); if (c.busy || (e !== 'server' && e !== 'sample')) return
  const msgs = text || img ? [...c.msgs, { r: 'u' as const, t: text, ...(img && { img }) }] : c.msgs; if (msgs.at(-1)?.r !== 'u') return
  web &&= canWeb(); const role = get().role, q = msgs.at(-1)!.t
  patch(ref, { msgs, busy: true, web: false, err: undefined, at: Date.now() })
  const mods = await Promise.all([import('./brief'), import('./search')]).catch(() => null); if (!mods) { patch(ref, { busy: false, err: 'net' }); return }
  const sub = subscribed(get(), account()), shut = ref.startsWith('ex-') && !canOpen(ref)
  if (SERVER) await Promise.all([ref.startsWith('ex-') && !shut && need(ref, sub), role === 'teacher' && sub && needAll()])
  if (!chats[ref]?.busy) return
  const [{ fileFor }, { passages }] = mods, ps = passages(q, get().stream, { sol: role === 'teacher' && sub, skip: ref, ...(ref && { budget: 4000, n: 4 }) }), refs = ps.map((p) => p.ref)
  const ctl = new AbortController(); live.set(ref, ctl); patch(ref, { msgs: [...msgs, { r: 'a', t: '' }], busy: true, web: false, err: undefined, at: Date.now() }); save()
  let got = '', raf = 0, src: Source[] = []
  const show = () => { raf = 0; if (live.get(ref) === ctl) patch(ref, { msgs: [...msgs, { r: 'a', t: got }] }) }
  const put = (t: string) => { got = t; raf ||= requestAnimationFrame(show) }
  let err: string | undefined
  try { src = await (e === 'server' ? viaServer : viaSample)({ ...(SERVER && shut && { ex: ref.slice(3) }), file: fileFor(get(), ref, web, shut), ctx: quote(ps), web, msgs, put, signal: ctl.signal, seek: (on) => live.get(ref) === ctl && patch(ref, { web: on }) }) } catch (x) { if (!ctl.signal.aborted) err = x instanceof ApiError ? x.code : 'ai-down' }
  cancelAnimationFrame(raf); if (live.get(ref) !== ctl) return
  live.delete(ref); if (!chats[ref]) return
  patch(ref, { msgs: got.trim() ? [...msgs, { r: 'a', t: got, ...(refs.length && { refs }), ...(src.length && { web: src }) }] : msgs, busy: false, web: false, err: err ?? (got.trim() || ctl.signal.aborted ? undefined : 'ai-down') }); save()
}
/** صورة إجابة التلميذ: نصغرها، وإعادة رسمها تحذف مكان التصوير المخزن فيها */
export async function shrink(f: File, max = 1400): Promise<string> {
  const b = await createImageBitmap(f, { imageOrientation: 'from-image' }).catch(() => { throw new ApiError('image') }), k = Math.min(1, max / Math.max(b.width, b.height)), c = document.createElement('canvas')
  c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height); b.close()
  for (const q of [0.82, 0.65, 0.45]) { const u = c.toDataURL('image/jpeg', q); if (u.length < 1_600_000) return u }
  throw new ApiError('big')
}

/** اللوحة الجانبية المفتوحة، ومعها الدرس أو التمرين الذي يراه الأستاذ */
let side: string | null = null
export const openTutor = (ref: string | null) => { side = ref; emit() }
export const useSide = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => side)
