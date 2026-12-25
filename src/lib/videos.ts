import raw from '../content/videos.md?raw'

export const VKINDS = ['قوائم تشغيل', 'شرح الدروس', 'ملخصات ومراجعة', 'تمارين محلولة', 'حلول البكالوريا'] as const
/** رابط يوتيوب. unit = 0: البرنامج كله. len: مدة الفيديو أو عدد فيديوهات القائمة. lesson: الدرس الموافق في التطبيق. other: من منهاج بلد آخر */
export interface Video { id: string; title: string; by: string; len: string; lesson: string; unit: number; kind: (typeof VKINDS)[number]; other: boolean; list: boolean }
/** السطر: id | العنوان | صاحب القناة | المدة | الدرس[ | منهاج آخر]. الترتيب داخل كل صنف حسب عدد المشاهدات */
export const VIDEOS: Video[] = raw.split(/^@unit /m).slice(1).flatMap((c) => {
  const [n, ...ls] = c.trim().split('\n'), xs: Video[] = []; let kind: Video['kind'] = VKINDS[0]
  for (const l of ls) {
    if (l.startsWith('@')) { kind = l.slice(1) as Video['kind']; continue }
    const [id, title, by, len, lesson, o] = l.split(' | '); xs.push({ id, title, by, len, lesson: lesson === '-' ? '' : lesson, unit: +n, kind, other: !!o, list: id.length > 11 })
  }
  return xs
})
/** تطبيع الكتابة العربية للبحث: بلا تشكيل ولا همزات */
export const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0655\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
