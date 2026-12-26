import { useSub } from '../lib/free'
import { Icon } from './bits'

/** ملفات PDF: مولدة من محتوى التطبيق نفسه بالأمر npm run pdf. من دون VITE_PDF يفتح الزر صفحة الطباعة، فيحفظها المتصفح PDF */
export const DOCS = [['course', 'الدرس المفصل', 'كل دروس الوحدة بالبراهين والرسوم'], ['summary', 'الملخص', 'القوانين والبيانات وأهم الأفكار'], ['exercises', 'التمارين المحلولة', 'كل تمارين الوحدة مع الحل وسلم التنقيط']] as const
/** غير المشترك يأخذ الدرس كاملا، والأسئلة دون حلولها من صفحة الطباعة */
export const Docs = ({ n }: { n: number }) => { const sub = useSub(); return <div className="docs">{DOCS.map(([k, t, d]) => <a key={k} className="panel" {...(!import.meta.env.VITE_PDF || (!sub && k !== 'course') ? { href: `#print-${n}/${k}` } : { href: `./pdf/almassar-u${n}-${k}.pdf`, target: '_blank', rel: 'noopener' })}><Icon n="text" s={22} /><b>{t} <small>PDF</small></b><p>{sub || k === 'course' ? d : k === 'summary' ? 'القوانين والبيانات، وعناوين الأفكار' : 'كل أسئلة الوحدة. الحلول للمشتركين'}</p></a>)}</div> }
