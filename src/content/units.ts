export type Stream = 'SE' | 'M' | 'TM'
export const STREAMS: Record<Stream, { name: string; hours: number; coef: number }> = {
  SE: { name: 'علوم تجريبية', hours: 3.5, coef: 5 },
  M: { name: 'رياضيات', hours: 4.5, coef: 6 },
  TM: { name: 'تقني رياضي', hours: 4.5, coef: 6 },
}
export interface Unit { n: number; title: string; short: string; fr: string; color: string; stage: string; /** لون غامق للعناوين المكتوبة على خلفية بيضاء */ deep: string; kind: 'كيمياء' | 'فيزياء'; streams: Stream[]; blurb: string
  /** رقم اختبار الوحدة في التقدم المحفوظ: ثابت حتى لو تغير ترتيب الوحدات */
  quiz: number
  /** وحدة خارج الملخص المرجعي: متاحة، لكنها لا تدخل في التقدم ولا في الموضوع التجريبي */
  extra?: true }
const all: Stream[] = ['SE', 'M', 'TM']
/** الترتيب والعناوين وفق «ملخصات العلوم الفيزيائية» للأستاذ بن فيلال كمال (2022–2023)، المشتركة بين الشعب الثلاث. */
export const SOURCE = 'مرتب وفق ملخصات العلوم الفيزيائية للأستاذ بن فيلال كمال (2022–2023)'
export const UNITS: Unit[] = [
  { n: 1, quiz: 1, short: 'المتابعة الزمنية', title: 'المتابعة الزمنية لتحول كيميائي في وسط مائي', fr: 'Cinétique chimique', color: 'var(--u1)', stage: 'var(--u1s)', deep: 'var(--u1d)', kind: 'كيمياء', streams: all, blurb: 'كيف نقيس سرعة تفاعل، وما الذي يجعله أسرع.' },
  { n: 2, quiz: 5, short: 'الجملة الميكانيكية', title: 'تطور جملة ميكانيكية', fr: 'Mécanique de Newton', color: 'var(--u2)', stage: 'var(--u2s)', deep: 'var(--u2d)', kind: 'فيزياء', streams: all, blurb: 'من كرية تسقط في الزيت إلى قمر حول الأرض.' },
  { n: 3, quiz: 3, short: 'الظواهر الكهربائية', title: 'دراسة ظواهر كهربائية', fr: 'Dipôles RC et RL', color: 'var(--u3)', stage: 'var(--u3s)', deep: 'var(--u3d)', kind: 'فيزياء', streams: all, blurb: 'مكثفة تشحن ووشيعة تقاوم: نظامان انتقاليان.' },
  { n: 4, quiz: 4, short: 'التوازن الكيميائي', title: 'تطور جملة كيميائية نحو حالة التوازن', fr: 'Acides, bases et équilibre', color: 'var(--u4)', stage: 'var(--u4s)', deep: 'var(--u4d)', kind: 'كيمياء', streams: all, blurb: 'الـ pH وثابت الحموضة ومنحنيات المعايرة.' },
  { n: 5, quiz: 2, short: 'التحولات النووية', title: 'دراسة تحولات نووية', fr: 'Transformations nucléaires', color: 'var(--u5)', stage: 'var(--u5s)', deep: 'var(--u5d)', kind: 'فيزياء', streams: all, blurb: 'التفكك، التأريخ، والطاقة المخبأة في الكتلة.' },
  { n: 6, quiz: 6, short: 'مراقبة التطور', title: 'مراقبة تطور جملة كيميائية', fr: 'Estérification et piles', color: 'var(--u6)', stage: 'var(--u6s)', deep: 'var(--u6d)', kind: 'كيمياء', streams: all, blurb: 'الأسترة والأعمدة: نتوقع جهة التفاعل ونوجهه.' },
  { n: 7, quiz: 7, short: 'التطورات المهتزة', title: 'التطورات المهتزة', fr: 'Oscillations libres', color: 'var(--u7)', stage: 'var(--u7s)', deep: 'var(--u7d)', kind: 'فيزياء', streams: ['M', 'TM'], extra: true, blurb: 'نابض، نواس، ودارة RLC بمعادلة واحدة.' },
]
export const unit = (n: number) => UNITS[n - 1]
/** ألوان الوحدة كمتغيرات CSS */
export const tint = (u: Unit) => ({ '--uc': u.color, '--us': u.stage, '--ud': u.deep }) as Record<string, string>
