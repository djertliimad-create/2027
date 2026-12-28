/** أساتذة الفيزياء المعروفون في الجزائر: ما ينشرونه على قنواتهم، مرتبا حسب وحدات البرنامج. روابط إلى صفحاتهم فقط، لا ينسخ التطبيق شيئا من محتواهم */
import raw from '../content/profs.md?raw'

export const DO = { d: 'دروس', m: 'دروس وتمارين', e: 'تمارين', b: 'حلول بكالوريات', i: 'أفكار وبراهين', r: 'مراجعة وملخصات', p: 'مكتسبات قبلية', l: 'تجارب ومحاكيات', c: 'نصائح وتنظيم' } as const
export type Do = keyof typeof DO
/** قائمة تشغيل أو فيديو: units فارغة تعني البرنامج كله. now: لبكالوريا هذه السنة */
export interface List { units: number[]; k: Do; n: number; now: boolean; t: string; id: string }
/** fans: مشتركو يوتيوب بالآلاف. len: المدة المعتادة لفيديو بالدقائق (وسيط آخر 30 فيديو). last: شهر آخر فيديو */
export interface Prof { id: string; name: string; ch: string; fans: number; vids: number; since: string; len: number; last: string; note: string; /** اسمه في قائمة الفيديوهات */ by?: string; lists: List[]; links: { k: 'ig' | 'fb' | 'tg' | 'web'; at: string; fans?: number }[] }
/** يوم قراءة الأعداد من القنوات */
export const READ = /^@read (\S+)/m.exec(raw)![1]
export const PROFS: Prof[] = raw.split(/^@prof /m).slice(1).map((c) => {
  const [head, ...ls] = c.trim().split('\n'), [id, name, ch, fans, vids, since, len, last] = head.split('|').map((x) => x.trim()), p: Prof = { id, name, ch, fans: +fans, vids: +vids, since, len: +len, last, note: '', lists: [], links: [] }
  for (const l of ls) {
    if (l.startsWith('> ')) p.note = l.slice(2)
    else if (l.startsWith('~ ')) p.by = l.slice(2)
    else if (l.startsWith('= ')) { const [k, at, f] = l.slice(2).split(' '); p.links.push({ k: k as Prof['links'][number]['k'], at, ...(f && { fans: +f }) }) }
    else { const [u, k, n, now, t, i] = l.split('|').map((x) => x.trim()); p.lists.push({ units: u === '0' ? [] : u.split(',').map(Number), k: k as Do, n: +n, now: now === '27', t, id: i }) }
  }
  return p
})
export const prof = (id?: string) => PROFS.find((p) => p.id === id)

export const channel = (p: Prof) => `https://www.youtube.com/channel/${p.ch}`
export const listUrl = (l: List) => `https://www.youtube.com/${l.id.startsWith('PL') ? 'playlist?list=' : 'watch?v='}${l.id}`
export const LINK = { ig: ['إنستغرام', 'https://www.instagram.com/'], fb: ['فيسبوك', 'https://www.facebook.com/'], tg: ['تلغرام', 'https://t.me/'], web: ['الموقع', 'https://'] } as const
/** 1450 → 1,45 مليون، 98.2 → 98 ألف */
export const crowd = (k: number) => (k >= 1000 ? `${String(+(k / 1000).toFixed(2)).replace('.', ',')} مليون` : `${Math.round(k)} ألف`)
export const LENS = { s: 'قصيرة، أقل من 20 د', n: 'متوسطة، 20 إلى 45 د', x: 'طويلة، أكثر من 45 د' } as const
export type Len = keyof typeof LENS
export const lenOf = (p: Prof): Len => (p.len < 20 ? 's' : p.len <= 45 ? 'n' : 'x')

/** ما يطلبه التلميذ. البحث عن الدروس أو التمارين يشمل القوائم التي تجمعهما */
export interface Want { u?: number; k?: Do | ''; len?: Len | ''; now?: boolean; q?: string }
const does = (l: List, k: Do) => l.k === k || (l.k === 'm' && (k === 'd' || k === 'e'))
export const listsFor = (p: Prof, w: Want) => p.lists.filter((l) => (!w.u || l.units.includes(w.u)) && (!w.k || does(l, w.k)) && (!w.now || l.now))
export const unitsOf = (p: Prof) => [...new Set(p.lists.flatMap((l) => l.units))].sort()
export const count = (ls: List[]) => ls.reduce((a, l) => a + l.n, 0)
export const SORTS = { fans: 'عدد المشتركين في القناة', many: 'عدد الفيديوهات في اختيارك', cover: 'عدد الوحدات المغطاة', now: 'عدد فيديوهات باك 2027' } as const
export type Sort = keyof typeof SORTS
const plain = (s: string) => s.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
/** ترتيب بأعداد معلنة فقط: لا رأي للتطبيق في جودة أستاذ */
export function rank(w: Want, by: Sort): { p: Prof; ls: List[] }[] {
  const all = PROFS.filter((p) => (!w.len || lenOf(p) === w.len) && (!w.q || plain(p.name + ' ' + p.note).includes(plain(w.q.trim())))).map((p) => ({ p, ls: listsFor(p, w) })).filter((x) => x.ls.length)
  const v = ({ p, ls }: (typeof all)[number]) => (by === 'many' ? count(ls) : by === 'cover' ? unitsOf(p).length : by === 'now' ? count(p.lists.filter((l) => l.now)) : p.fans)
  return all.sort((a, b) => v(b) - v(a) || b.p.fans - a.p.fans)
}
