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
  { n: 1, quiz: 1, short: 'المتابعة الزمنية', title: 'المتابعة الزمنية لتحول كيميائي في وسط مائي', fr: 'Cinétique chimique', color: '#FF8A6B', stage: '#FFCDBD', deep: '#A8351C', kind: 'كيمياء', streams: all, blurb: 'كيف نقيس سرعة تفاعل، وما الذي يجعله أسرع.' },
  { n: 2, quiz: 5, short: 'الجملة الميكانيكية', title: 'تطور جملة ميكانيكية', fr: 'Mécanique de Newton', color: '#BF9EFF', stage: '#DFD0FF', deep: '#6236C9', kind: 'فيزياء', streams: all, blurb: 'من كرية تسقط في الزيت إلى قمر حول الأرض.' },
  { n: 3, quiz: 3, short: 'الظواهر الكهربائية', title: 'دراسة ظواهر كهربائية', fr: 'Dipôles RC et RL', color: '#8FB2FF', stage: '#C6D8FF', deep: '#1D4FBF', kind: 'فيزياء', streams: all, blurb: 'مكثفة تشحن ووشيعة تقاوم: نظامان انتقاليان.' },
  { n: 4, quiz: 4, short: 'التوازن الكيميائي', title: 'تطور جملة كيميائية نحو حالة التوازن', fr: 'Acides, bases et équilibre', color: '#FF9CCB', stage: '#FFD0E6', deep: '#A81F66', kind: 'كيمياء', streams: all, blurb: 'الـ pH وثابت الحموضة ومنحنيات المعايرة.' },
  { n: 5, quiz: 2, short: 'التحولات النووية', title: 'دراسة تحولات نووية', fr: 'Transformations nucléaires', color: '#CFEE5A', stage: '#E6F5A8', deep: '#4C6600', kind: 'فيزياء', streams: all, blurb: 'التفكك، التأريخ، والطاقة المخبأة في الكتلة.' },
  { n: 6, quiz: 6, short: 'مراقبة التطور', title: 'مراقبة تطور جملة كيميائية', fr: 'Estérification et piles', color: '#6FDDAF', stage: '#BDF0DA', deep: '#0A6E4D', kind: 'كيمياء', streams: all, blurb: 'الأسترة والأعمدة: نتوقع جهة التفاعل ونوجهه.' },
  { n: 7, quiz: 7, short: 'التطورات المهتزة', title: 'التطورات المهتزة', fr: 'Oscillations libres', color: '#FFC938', stage: '#FFE59A', deep: '#7E5200', kind: 'فيزياء', streams: ['M', 'TM'], extra: true, blurb: 'نابض، نواس، ودارة RLC بمعادلة واحدة.' },
]
export const unit = (n: number) => UNITS[n - 1]
