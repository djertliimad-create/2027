import Anthropic from '@anthropic-ai/sdk'
import { SYSTEM, compose, type Msg } from '../src/lib/prompt'
import { Fail, body, int, q, quota, today, type Env, type User } from './index'

const IMG = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/
const EFFORT = ['low', 'medium', 'high', 'xhigh', 'max'] as const
/** رسالة واحدة من حصة اليوم، بعملية ذرية: لا يتجاوز الحد من يرسل طلبات متزامنة */
const take = async (e: Env, user: string, day: string, max: number) => max > 0 && !!(await q(e, 'INSERT INTO usage(user,day,n) VALUES(?,?,1) ON CONFLICT(user,day) DO UPDATE SET n=n+1 WHERE n<? RETURNING n', user, day, max).first())
const back = (e: Env, user: string, day: string) => q(e, 'UPDATE usage SET n=MAX(0,n-1) WHERE user=? AND day=?', user, day).run()
const code = (x: unknown) => (x instanceof Anthropic.RateLimitError ? 'busy' : x instanceof Anthropic.AuthenticationError || x instanceof Anthropic.PermissionDeniedError || x instanceof Anthropic.NotFoundError ? 'ai-setup' : x instanceof Anthropic.BadRequestError ? 'ai-bad' : 'ai-down')

/** يعيد أسطر JSON: {t} قطعة من الجواب، ثم {done,left} أو {error} */
export async function tutor(r: Request, e: Env, u: User): Promise<Response> {
  if (!e.ANTHROPIC_API_KEY || !e.AI_MODEL) throw new Fail(503, 'ai-off')
  const b = await body<{ file?: unknown; msgs?: unknown }>(r, 2_400_000), file = String(b.file ?? '').slice(0, 24_000)
  const msgs = (Array.isArray(b.msgs) ? b.msgs : []).slice(-24).map((m): Msg => ({ r: m?.r === 'a' ? 'a' : 'u', t: String(m?.t ?? '').slice(0, 6000), img: typeof m?.img === 'string' && m.img ? 'x' : undefined }))
  const last = msgs[msgs.length - 1], raw = (b.msgs as { img?: unknown }[] | undefined)?.at(-1)?.img
  if (!last || last.r !== 'u' || (!last.t.trim() && !last.img)) throw new Fail(400, 'bad')
  const pic = typeof raw === 'string' && raw ? raw.match(IMG) : null
  if (raw && !pic) throw new Fail(400, 'image')
  const day = today(), max = quota(e, u)
  if (!(await take(e, u.id, day, max))) throw new Fail(429, u.until > Date.now() ? 'quota' : 'quota-free')
  if (!(await take(e, '*', day, int(e.DAY_CAP, 200)))) { await back(e, u.id, day); throw new Fail(429, 'cap') }

  const messages: Anthropic.Beta.BetaMessageParam[] = compose(file, msgs)
  if (pic) { const m = messages[messages.length - 1]; m.content = [{ type: 'image', source: { type: 'base64', media_type: pic[1] as 'image/jpeg', data: pic[2] } }, { type: 'text', text: m.content as string }] }
  const ai = new Anthropic({ apiKey: e.ANTHROPIC_API_KEY, baseURL: e.ANTHROPIC_BASE_URL || undefined, maxRetries: 1, timeout: 120_000 })
  const halt = new AbortController(), ask = { signal: halt.signal }
  // البث الخام أخف على المعالج من تجميع الرسالة كاملة: مهم في خطة Cloudflare المجانية
  const s = ai.beta.messages.create({
    stream: true, model: e.AI_MODEL, max_tokens: 16_000, system: SYSTEM, messages, cache_control: { type: 'ephemeral' },
    output_config: { effort: EFFORT.find((x) => x === e.AI_EFFORT) ?? 'medium' },
    // فيزياء نووية وكيمياء: قد يرفض مرشح السلامة سؤالا مدرسيا، فيعيد النموذج البديل المحاولة داخل نفس الطلب
    betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
  }, ask)
  s.catch(() => {}) // يُعالج الخطأ داخل البث
  const enc = new TextEncoder(); let sent = 0, open = true
  const out = new ReadableStream<Uint8Array>({
    async start(c) {
      const put = (o: unknown) => { if (open) try { c.enqueue(enc.encode(JSON.stringify(o) + '\n')) } catch { open = false } }
      try {
        let tin = 0, tout = 0, stop: string | null = null
        for await (const x of await s) {
          if (x.type === 'content_block_delta') { if (x.delta.type === 'text_delta') { sent += x.delta.text.length; put({ t: x.delta.text }) } }
          else if (x.type === 'message_start') { const n = x.message.usage; tin = n.input_tokens + (n.cache_creation_input_tokens ?? 0) + (n.cache_read_input_tokens ?? 0) }
          else if (x.type === 'message_delta') { stop = x.delta.stop_reason; tout = x.usage.output_tokens }
        }
        if (!stop) throw new Error('stream ended early')
        await q(e, "UPDATE usage SET tin=tin+?, tout=tout+? WHERE day=? AND user IN (?,'*')", tin, tout, day, u.id).run()
        const used = await q(e, 'SELECT n FROM usage WHERE user=? AND day=?', u.id, day).first<{ n: number }>()
        if (stop === 'refusal') { await Promise.all([back(e, u.id, day), back(e, '*', day)]); put({ error: 'refusal' }) }
        else put({ done: 1, cut: stop === 'max_tokens' ? 1 : 0, left: Math.max(0, max - (used?.n ?? 0)) })
      } catch (x) {
        // خطأ من عندنا قبل أول كلمة: نعيد الرسالة إلى حصة التلميذ. من ألغى بنفسه تُحسب عليه
        if (!sent && open) await Promise.all([back(e, u.id, day), back(e, '*', day)]).catch(() => {})
        if (open) console.error('tutor', code(x), x instanceof Anthropic.APIError ? x.status : String(x))
        put({ error: code(x) })
      }
      if (open) { open = false; c.close() }
    },
    cancel() { open = false; halt.abort() },
  })
  return new Response(out, { headers: { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } })
}
