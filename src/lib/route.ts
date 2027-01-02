import { useSyncExternalStore } from 'react'
// المسار محفوظ في الذاكرة أيضا: داخل إطار معاينة أو ملف واحد قد لا يعمل عنوان الصفحة
const hash = () => { try { return location.hash.slice(1) } catch { return '' } }
let route = hash() || 'home'
const subs = new Set<() => void>(), move = (h: string) => { if (h !== route) { route = h; subs.forEach((f) => f()) } }
export const go = (h: string) => { try { location.hash = h } catch { /* إطار مغلق */ } move(h) }
// تُستورد الصفحات في الاختبارات أيضا، حيث لا نافذة
if (typeof window !== 'undefined') {
  addEventListener('hashchange', () => move(hash() || 'home'))
  addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.('a[href^="#"]')
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault(); go(a.getAttribute('href')!.slice(1))
  })
}
export const here = () => route
/** من طلب منه التطبيق حسابا يعود بعد الدخول إلى حيث كان */
let back = ''
export const comeBack = (to: string) => { back = to }
export const backTo = () => { const to = back; back = ''; return to }
export const useRoute = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => route)
