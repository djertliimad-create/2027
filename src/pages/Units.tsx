import { SOURCE } from '../content/units'
import { Icon } from '../ui/bits'
import { StreamPick, UnitFrames } from './Home'

export const Units = () => <><header className="top"><h1>الدروس</h1><p>{SOURCE}.</p><a className="btn ghost" href="#live"><Icon n="sliders" /> الأوراق الحية</a> <a className="btn ghost" href="#index"><Icon n="list" /> فهرس الملخص: أين تجد كل صفحة</a> <a className="btn ghost" href="#videos"><Icon n="play" /> فيديوهات وملخصات PDF</a> <a className="btn ghost" href="#profs"><Icon n="users" /> اختر أستاذك</a><StreamPick /></header><section className="board flush"><UnitFrames /></section></>
