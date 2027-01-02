import Anthropic from '@anthropic-ai/sdk'
import { LOCKED, compose, envelope, systemFor, type Msg, type Source } from '../src/lib/prompt'
import { itemOf } from '../src/lib/strip'
import { Fail, body, entitled, int, q, quota, today, type Env, type User } from './index'

const IMG = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/
const EFFORT = ['low', 'medium', 'high', 'xhigh', 'max'] as const
/** رسالة واحدة من حصة اليوم، بعملية ذرية: لا يتجاوز الحد من يرسل طلبات متزامنة */
const take = async (e: Env, user: string, day: string, max: number) => max > 0 && !!(await q(e, 'INSERT INTO usage(user,day,n) VALUES(?,?,1) ON CONFLICT(user,day) DO UPDATE SET n=n+1 WHERE n<? RETURNING n', user, day, max).first())
const back = (e: Env, user: string, day: string) => q(e, 'UPDATE usage SET n=MAX(0,n-1) WHERE user=? AND day=?', user, day).run()
const code = (x: unknown) => (x instanceof Anthropic.RateLimitError ? 'busy' : x instanceof Anthropic.AuthenticationError || x instanceof Anthropic.PermissionDeniedError || x instanceof Anthropic.NotFoundError ? 'ai-setup' : x instanceof Anthropic.BadRequestError ? 'ai-bad' : 'ai-down')

const CACHE = { cache_control: { type: 'ephemeral' } } as const, ROUNDS = 4
/** بحث مباشر دون تنفيذ برامج: يعمل مع كل النماذج، ونتائجه تصل مع البث */
const webTool = (e: Env): Anthropic.Beta.BetaWebSearchTool20260318 => { const only = (e.SEARCH_DOMAINS ?? '').split(',').map((x) => x.trim().replace(/^https?:\/\//, '')).filter(Boolean).slice(0, 20); return { type: 'web_search_20260318', name: 'web_search', max_uses: 4, allowed_callers: ['direct'], user_location: { type: 'approximate', timezone: 'Africa/Algiers' }, ...(only.length && { allowed_domains: only }) } }
/** الصفحات التي استشهد بها النموذج مرقمة بترتيب ظهورها، وإن لم يستشهد بشيء فما وجده البحث */
class Sources {
  cited: Source[] = []; found: Source[] = []
  add(k: 'cited' | 'found', url: unknown, title: unknown) { if (typeof url !== 'string' || !/^https?:\/\//.test(url)) return 0; const xs = this[k], i = xs.findIndex((x) => x.url === url); if (i >= 0) return i + 1; if (xs.length >= 8) return 0; return xs.push({ url: url.slice(0, 600), title: String(title ?? '').slice(0, 160) }) }
  get list() { return this.cited.length ? this.cited : this.found.slice(0, 5) }
}

/** تمرين حله مقفل في جهاز السائل: نضيف الحل هنا، ليصحح الأستاذ عمله دون أن يصل النص إلى الجهاز */
async function hidden(e: Env, u: User, id: unknown) {
  const ex = typeof id === 'string' ? itemOf(e.VAULT ?? {}, `ex-${id}`)?.x : undefined; if (!ex) return ''
  return `\n\nالحل النموذجي للتمرين المفتوح أمامه، لك وحدك:\n${ex.split(/^@q /m).slice(1).map((q, i) => `السؤال ${i + 1}: ${q.split('\n').slice(1).join('\n').trim()}`).join('\n').slice(0, 14_000)}${(await entitled(e, u, `ex-${id}`)) ? '' : `\n${LOCKED}`}`
}

/** يعيد أسطر JSON: {t} قطعة من الجواب، {web} بدأ البحث (1) أو انتهى (2)، {src} الصفحات، ثم {done,left} أو {error} */
export async function tutor(r: Request, e: Env, u: User): Promise<Response> {
  if (!e.ANTHROPIC_API_KEY || !e.AI_MODEL) throw new Fail(503, 'ai-off')
  const b = await body<{ ex?: unknown; file?: unknown; ctx?: unknown; web?: unknown; msgs?: unknown }>(r, 2_400_000), file = String(b.file ?? '').slice(0, 24_000) + (await hidden(e, u, b.ex)), ctx = String(b.ctx ?? '').slice(0, 9000), web = b.web === 1
  const msgs = (Array.isArray(b.msgs) ? b.msgs : []).slice(-24).map((m): Msg => ({ r: m?.r === 'a' ? 'a' : 'u', t: String(m?.t ?? '').slice(0, 6000), img: typeof m?.img === 'string' && m.img ? 'x' : undefined }))
  const last = msgs[msgs.length - 1], raw = (b.msgs as { img?: unknown }[] | undefined)?.at(-1)?.img
  if (!last || last.r !== 'u' || (!last.t.trim() && !last.img)) throw new Fail(400, 'bad')
  const pic = typeof raw === 'string' && raw ? raw.match(IMG) : null
  if (raw && !pic) throw new Fail(400, 'image')
  const day = today(), wday = `w${day}`, max = quota(e, u), wmax = int(e.WEB_MSGS, 3)
  if (web && !wmax) throw new Fail(400, 'web-off')
  if (!(await take(e, u.id, day, max))) throw new Fail(429, u.until > Date.now() ? 'quota' : 'quota-free')
  if (web && !(await take(e, u.id, wday, wmax))) { await back(e, u.id, day); throw new Fail(429, 'web-quota') }
  // سقف اليوم للجميع، وللمجانيين جزء منه فقط: لا يتوقف الأستاذ عن المشترك لأن غيره استهلك الرسائل
  const cap = int(e.DAY_CAP, 200), free = u.until <= Date.now(), mine = () => [back(e, u.id, day), ...(web ? [back(e, u.id, wday)] : [])]
  const undo = () => Promise.all([...mine(), back(e, '*', day), ...(free ? [back(e, '*free', day)] : [])])
  if (free && !(await take(e, '*free', day, int(e.FREE_CAP, Math.ceil(cap / 2))))) { await Promise.all(mine()); throw new Fail(429, 'cap') }
  if (!(await take(e, '*', day, cap))) { await Promise.all([...mine(), ...(free ? [back(e, '*free', day)] : [])]); throw new Fail(429, 'cap') }

  // ما يتكرر بين رسائل المحادثة يُخزَّن عند المزوّد: التعليمات، والملف، وما سبق آخر سؤال. الفقرات تتغير مع كل سؤال فتبقى خارجه
  const parts = compose('', msgs, ctx), messages: Anthropic.Beta.BetaMessageParam[] = parts.map((m, i) => ({ role: m.role, content: [
    ...(i || !file ? [] : [{ type: 'text' as const, text: envelope(file).trim(), ...CACHE }]),
    ...(pic && i === parts.length - 1 ? [{ type: 'image' as const, source: { type: 'base64' as const, media_type: pic[1] as 'image/jpeg', data: pic[2] } }] : []),
    { type: 'text' as const, text: m.content, ...(i && i === parts.length - 2 && CACHE) }] }))
  const ai = new Anthropic({ apiKey: e.ANTHROPIC_API_KEY, baseURL: e.ANTHROPIC_BASE_URL || undefined, maxRetries: 1, timeout: 120_000 })
  const halt = new AbortController(), ask = { signal: halt.signal }
  const params = {
    model: e.AI_MODEL, max_tokens: 16_000, system: [{ type: 'text' as const, text: systemFor(u.role), ...CACHE }], messages,
    output_config: { effort: EFFORT.find((x) => x === e.AI_EFFORT) ?? 'medium' }, ...(web && { tools: [webTool(e)] }),
    // فيزياء نووية وكيمياء: قد يرفض مرشح السلامة سؤالا مدرسيا، فيعيد النموذج البديل المحاولة داخل نفس الطلب
    betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const,
  }
  const enc = new TextEncoder(), src = new Sources(); let sent = 0, open = true
  const out = new ReadableStream<Uint8Array>({
    async start(c) {
      const put = (o: unknown) => { if (open) try { c.enqueue(enc.encode(JSON.stringify(o) + '\n')) } catch { open = false } }
      try {
        let tin = 0, tout = 0, asked = 0, stop: string | null = null
        for (let round = 0; round < ROUNDS; round++) {
          // البث الخام أخف على المعالج من تجميع الرسالة كاملة: مهم في خطة Cloudflare المجانية. البحث وحده يحتاج إلى الرسالة مجمعة، ليكملها المزوّد إذا توقف في وسطها
          const full = web ? ai.beta.messages.stream(params, ask) : null, cites = new Set<number>(); let used = 0, wrote = 0, found = 0
          for await (const x of full ?? (await ai.beta.messages.create({ ...params, stream: true }, ask))) {
            if (x.type === 'content_block_delta') {
              if (x.delta.type === 'text_delta') { sent += x.delta.text.length; put({ t: x.delta.text }) }
              else if (x.delta.type === 'citations_delta' && x.delta.citation.type === 'web_search_result_location') { const k = src.add('cited', x.delta.citation.url, x.delta.citation.title); if (k) cites.add(k) }
            } else if (x.type === 'content_block_start') {
              if (x.content_block.type === 'server_tool_use') put({ web: 1 })
              else if (x.content_block.type === 'web_search_tool_result') { put({ web: 2 }); if (Array.isArray(x.content_block.content)) for (const y of x.content_block.content) src.add('found', y.url, y.title) }
            } else if (x.type === 'content_block_stop') { if (cites.size) put({ t: [...cites].map((k) => `[[w${k}]]`).join('') }); cites.clear() }
            else if (x.type === 'message_start') { const n = x.message.usage; used = n.input_tokens + (n.cache_creation_input_tokens ?? 0) + (n.cache_read_input_tokens ?? 0) }
            else if (x.type === 'message_delta') { stop = x.delta.stop_reason; wrote = x.usage.output_tokens; used = Math.max(used, (x.usage.input_tokens ?? 0) + (x.usage.cache_creation_input_tokens ?? 0) + (x.usage.cache_read_input_tokens ?? 0)); found = x.usage.server_tool_use?.web_search_requests ?? found }
          }
          tin += used; tout += wrote; asked += found
          if (!stop) throw new Error('stream ended early')
          if (stop !== 'pause_turn' || !full) break
          params.messages = [...params.messages, { role: 'assistant', content: (await full.finalMessage()).content }]
        }
        await q(e, "UPDATE usage SET tin=tin+?, tout=tout+? WHERE day=? AND user IN (?,'*')", tin, tout, day, u.id).run()
        if (asked) await q(e, "INSERT INTO usage(user,day,n) VALUES('*',?,?) ON CONFLICT(user,day) DO UPDATE SET n=n+excluded.n", wday, asked).run()
        const used = await q(e, 'SELECT n FROM usage WHERE user=? AND day=?', u.id, day).first<{ n: number }>()
        if (stop === 'refusal') { await undo(); put({ error: 'refusal' }) }
        else { if (src.list.length) put({ src: src.list }); put({ done: 1, cut: stop === 'max_tokens' || stop === 'pause_turn' ? 1 : 0, left: Math.max(0, max - (used?.n ?? 0)) }) }
      } catch (x) {
        // خطأ من عندنا قبل أول كلمة: نعيد الرسالة إلى حصة التلميذ. من ألغى بنفسه تُحسب عليه
        if (!sent && open) await undo().catch(() => {})
        if (open) console.error('tutor', code(x), x instanceof Anthropic.APIError ? x.status : String(x))
        put({ error: code(x) })
      }
      if (open) { open = false; c.close() }
    },
    cancel() { open = false; halt.abort() },
  })
  return new Response(out, { headers: { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } })
}
