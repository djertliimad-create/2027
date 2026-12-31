import { useSyncExternalStore } from 'react'
const q = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme:dark)') : undefined
/** وضع الجهاز الآن: ليلي أم لا */
export const useNight = () => useSyncExternalStore((f) => { q?.addEventListener('change', f); return () => q?.removeEventListener('change', f) }, () => !!q?.matches)
