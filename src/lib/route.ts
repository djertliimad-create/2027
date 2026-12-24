import { useSyncExternalStore } from 'react'
const read = () => location.hash.slice(1) || 'home'
export const go = (h: string) => { location.hash = h }
export const useRoute = () => useSyncExternalStore((f) => (addEventListener('hashchange', f), () => removeEventListener('hashchange', f)), read)
