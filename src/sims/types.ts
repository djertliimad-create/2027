import type { Build } from '../three/kit'
export type P = Record<string, number>
export interface Param { key: string; label: string; sym?: string; unit?: string; min: number; max: number; step: number; def: number; /** لا يقبل إلا الأعداد الصحيحة */ int?: true; options?: string[]; show?: (p: P) => boolean }
export interface Layer { key: string; label: string; def: boolean }
export interface Readout { label: string; sym: string; value: string; unit?: string; hot?: boolean }
export interface Series { name: string; sym: string; color: 1 | 2 | 3; f: (x: number) => number; dash?: boolean }
export interface Mark { x?: number; y?: number; label: string }
export interface Chart {
  id: string; title: string; x: { sym: string; unit: string; max: number; min?: number }; y: { sym: string; unit: string; min?: number; max?: number }
  series: Series[]; marks?: Mark[]; /** موضع المؤشر إن لم يكن محور الفواصل هو الزمن */ at?: number; points?: { x: number; y: number; label?: string; on?: boolean }[]
}
export interface SimDef {
  id: string; unit: number; /** خارج الملخص المرجعي */ extra?: true; title: string; fr: string; blurb: string
  params: Param[]; layers: Layer[]; presets?: { label: string; p: P }[]
  /** محور التقدم: الزمن أو الحجم المضاف. null = مشهد ساكن */
  timeline: null | { sym: string; unit: string; max: (p: P) => number; seconds: number; loop?: boolean; verb?: string }
  readouts: (p: P, t: number) => Readout[]; charts: (p: P, t: number) => Chart[]
  tasks: { do: string; see: string }[]; camera: { pos: [number, number, number]; look: [number, number, number] }
  /** مشهد يأتي مع التعريف بدل ملف في scenes: محاكاة أنشأها الأستاذ */ scene?: () => Promise<Build>
}
export const defaults = (d: SimDef): P => Object.fromEntries(d.params.map((x) => [x.key, x.def]))
