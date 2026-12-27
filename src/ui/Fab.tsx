import { openTutor, useSide } from '../lib/tutor'
import { Icon } from './bits'

/** زر ثابت في صفحات الدروس والتمارين */
export const Fab = ({ id }: { id: string }) => (useSide() ? null : <button className="fab" onClick={() => openTutor(id)}><Icon n="coach" s={22} /> اسأل الأستاذ</button>)
