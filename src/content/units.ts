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
  { n: 1, quiz: 1, short: 'المتابعة الزمنية', title: 'المتابعة الزمنية لتحول كيميائي في وسط مائي', fr: 'Cinétique chimique', color: '#f7baa9', stage: '#fde3dc', deep: '#7b3a29', kind: 'كيمياء', streams: all, blurb: 'كيف نقيس سرعة تفاعل، وما الذي يجعله أسرع.' },
  { n: 2, quiz: 5, short: 'الجملة الميكانيكية', title: 'تطور جملة ميكانيكية', fr: 'Mécanique de Newton', color: '#d2c0f5', stage: '#ece5fb', deep: '#58427c', kind: 'فيزياء', streams: all, blurb: 'من كرية تسقط في الزيت إلى قمر حول الأرض.' },
  { n: 3, quiz: 3, short: 'الظواهر الكهربائية', title: 'دراسة ظواهر كهربائية', fr: 'Dipôles RC et RL', color: '#a6cffa', stage: '#dbecfd', deep: '#205282', kind: 'فيزياء', streams: all, blurb: 'مكثفة تشحن ووشيعة تقاوم: نظامان انتقاليان.' },
  { n: 4, quiz: 4, short: 'التوازن الكيميائي', title: 'تطور جملة كيميائية نحو حالة التوازن', fr: 'Acides, bases et équilibre', color: '#f2b7d0', stage: '#fbe2ec', deep: '#763755', kind: 'كيمياء', streams: all, blurb: 'الـ pH وثابت الحموضة ومنحنيات المعايرة.' },
  { n: 5, quiz: 2, short: 'التحولات النووية', title: 'دراسة تحولات نووية', fr: 'Transformations nucléaires', color: '#d7dd93', stage: '#edf0d0', deep: '#4f5505', kind: 'فيزياء', streams: all, blurb: 'التفكك، التأريخ، والطاقة المخبأة في الكتلة.' },
  { n: 6, quiz: 6, short: 'مراقبة التطور', title: 'مراقبة تطور جملة كيميائية', fr: 'Estérification et piles', color: '#9cdbbe', stage: '#d8f0e5', deep: '#045f43', kind: 'كيمياء', streams: all, blurb: 'الأسترة والأعمدة: نتوقع جهة التفاعل ونوجهه.' },
  { n: 7, quiz: 7, short: 'التطورات المهتزة', title: 'التطورات المهتزة', fr: 'Oscillations libres', color: '#f1d291', stage: '#faecd2', deep: '#704e00', kind: 'فيزياء', streams: ['M', 'TM'], extra: true, blurb: 'نابض، نواس، ودارة RLC بمعادلة واحدة.' },
]
export const unit = (n: number) => UNITS[n - 1]
/** ألوان الوحدة كمتغيرات CSS */
export const tint = (u: Unit) => ({ '--uc': u.color, '--us': u.stage, '--ud': u.deep }) as Record<string, string>
