import { useSyncExternalStore } from 'react'
import type { Stream } from '../content/units'
export interface Card { box: number; due: string }
export interface Exam { ids: string[]; stream: Stream; start: number; end?: number; marks: Record<string, number> }
export interface State {
  exam?: Exam
  stream: Stream; examDate: string
  done: Record<string, 1>; quiz: Record<string, number>; ex: Record<string, 1>; labs: Record<string, 1>; cards: Record<string, Card>; vids: Record<string, 1>
  /** حجم خط الورقة */ zoom?: number; /** عدد الأرقام المعنوية في حسابات المخابر */ sig?: number
}
const KEY = 'majal:v1'
const init: State = { stream: 'SE', examDate: '2027-06-07', done: {}, quiz: {}, ex: {}, labs: {}, cards: {}, vids: {} }
let state: State = init
try { state = { ...init, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { /* التخزين غير متاح: نواصل دون حفظ */ }
const subs = new Set<() => void>()
export function set(patch: Partial<State> | ((s: State) => Partial<State>)) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* مثل ما سبق */ }
  subs.forEach((f) => f())
}
export const useStore = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => state)

export const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const addDays = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return day(d) }
export function daysTo(iso: string) {
  const [y, m, d] = iso.split('-').map(Number), n = new Date()
  return Math.round((new Date(y, m - 1, d).getTime() - new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime()) / 864e5)
}
/** صناديق لايتنر: 1، 2، 4، 8، 16 يوما */
export const nextCard = (c: Card | undefined, ok: boolean): Card => {
  const box = ok ? Math.min(5, (c?.box ?? 0) + 1) : 1
  return { box, due: ok ? addDays(2 ** (box - 1)) : day() }
}
