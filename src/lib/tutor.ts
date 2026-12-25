/** المحادثة مع الأستاذ الذكي: عبر خادم التطبيق، أو عبر Claude عند فتح المعاينة داخله */
import { useSyncExternalStore } from 'react'
import { ApiError, SERVER, account, onLeave, setLeft } from './account'
import { fileFor } from './file'
import { SYSTEM, compose, type Msg } from './prompt'
import { get } from './store'

type Sample = (input: string | { role: 'user' | 'assistant'; content: string }[], o: { onText?: (x: { text: string; delta: string }) => void; signal?: AbortSignal; modelTier?: 'default' | 'complex'; cache?: boolean; images?: Blob[] }) => Promise<{ text: string; truncated: boolean }>
type WithLimits = Sample & { limits?: () => Promise<{ images?: boolean }> }
declare global { interface Window { claude?: { use(name: string): Promise<unknown> } } }
let sample: Sample | null | undefined = typeof window !== 'undefined' && !SERVER && window.claude?.use ? undefined : null
/** wait: نسأل المعاينة إن كانت تسمح. login: يلزم حساب. none: لا أستاذ في هذه النسخة */
export type Engine = 'server' | 'sample' | 'wait' | 'login' | 'none'
export function engine(): Engine {
  if (!SERVER) return sample ? 'sample' : sample === undefined ? 'wait' : 'none'
  const a = account(); return a.state === 'wait' ? 'wait' : a.user ? (a.cfg.ai ? 'server' : 'none') : a.cfg.ai || a.state === 'offline' ? 'login' : 'none'
}

export interface Chat { msgs: Msg[]; busy?: boolean; err?: string; at: number }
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
let pics = SERVER
/** هل يقرأ الأستاذ صور الإجابات هنا */
export const canSee = () => pics
if (sample === undefined) window.claude!.use('sample').then(async (f) => { if (typeof f !== 'function') { sample = null; return } pics = !!(await (f as WithLimits).limits?.().catch(() => null))?.images; sample = f as Sample }).catch(() => { sample = null }).finally(emit)
export const useEngine = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), engine)

async function viaServer(file: string, msgs: Msg[], put: (t: string) => void, signal: AbortSignal) {
  // الصورة المرسلة هي صورة آخر رسالة فقط
  const body = JSON.stringify({ file, msgs: msgs.slice(-20).map((m, i, a) => (i < a.length - 1 && m.img ? { ...m, img: 'x' } : m)) })
  let r: Response
  try { r = await fetch('/api/tutor', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body, signal }) } catch (e) { if (signal.aborted) throw e; throw new ApiError('net') }
  if (!r.ok || !r.body) throw new ApiError((await r.json().catch(() => null))?.error ?? 'ai-down')
  const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', text = '', end = false
  for (;;) {
    const { done, value } = await rd.read().catch((e) => { if (signal.aborted) throw e; throw new ApiError('ai-down') })
    buf += done ? dec.decode() : dec.decode(value, { stream: true })
    for (let i; (i = buf.indexOf('\n')) >= 0; buf = buf.slice(i + 1)) {
      const x = JSON.parse(buf.slice(0, i) || '{}')
      if (x.t) put((text += x.t)); if (x.error) throw new ApiError(x.error)
      if (x.done) { end = true; setLeft(x.left); if (x.cut) put(text + CUT) }
    }
    if (done) { if (!end) throw new ApiError('ai-down'); return }
  }
}
const blob = (u: string) => { const b = atob(u.slice(u.indexOf(',') + 1)); return new Blob([Uint8Array.from(b, (c) => c.charCodeAt(0))], { type: 'image/jpeg' }) }
const CUT = '\n\nانقطع الجواب لطوله. اكتب «أكمل» لأواصل.'
async function viaSample(file: string, msgs: Msg[], put: (t: string) => void, signal: AbortSignal) {
  const m = compose(file, msgs); m[0].content = `${SYSTEM}\n\n${m[0].content}`
  const pic = msgs.at(-1)?.img, images = pic?.startsWith('data:') && pics ? [blob(pic)] : undefined
  try { const r = await sample!(m, { ...(images && { images }), onText: (x) => put(x.text), signal, modelTier: 'complex', cache: false }); put(r.text + (r.truncated ? CUT : '')) } catch (e) {
    if (signal.aborted) throw e
    const c = (e as { code?: string })?.code; if (c === 'not_granted') { sample = null; emit() }
    throw new ApiError(c === 'rate_limited' ? 'busy' : 'ai-down')
  }
}
/** يرسل رسالة التلميذ ويكتب الجواب قطعة قطعة. text فارغ يعني إعادة المحاولة */
export async function ask(ref: string, text: string, img?: string) {
  const c = chats[ref] ?? none, e = engine(); if (c.busy || (e !== 'server' && e !== 'sample')) return
  const msgs = text || img ? [...c.msgs, { r: 'u' as const, t: text, ...(img && { img }) }] : c.msgs; if (msgs.at(-1)?.r !== 'u') return
  const ctl = new AbortController(); live.set(ref, ctl); patch(ref, { msgs: [...msgs, { r: 'a', t: '' }], busy: true, err: undefined, at: Date.now() }); save()
  let got = '', raf = 0
  const show = () => { raf = 0; if (live.get(ref) === ctl) patch(ref, { msgs: [...msgs, { r: 'a', t: got }] }) }
  const put = (t: string) => { got = t; raf ||= requestAnimationFrame(show) }
  let err: string | undefined
  try { await (e === 'server' ? viaServer : viaSample)(fileFor(get(), ref), msgs, put, ctl.signal) } catch (x) { if (!ctl.signal.aborted) err = x instanceof ApiError ? x.code : 'ai-down' }
  cancelAnimationFrame(raf); if (live.get(ref) !== ctl) return
  live.delete(ref); if (!chats[ref]) return
  patch(ref, { msgs: got.trim() ? [...msgs, { r: 'a', t: got }] : msgs, busy: false, err: err ?? (got.trim() || ctl.signal.aborted ? undefined : 'ai-down') }); save()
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
