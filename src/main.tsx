import { createRoot } from 'react-dom/client'
import '@fontsource-variable/readex-pro/wght.css'
import 'katex/dist/katex.min.css'
import './styles.css'
import App from './App'
createRoot(document.getElementById('root')!).render(<App />)
if (import.meta.env.PROD && 'serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
  try { navigator.serviceWorker.register('./sw.js').catch(() => { /* غير مسموح في هذا السياق: التطبيق يعمل دون وضع عدم الاتصال */ }) } catch { /* مثل ما سبق */ }
}
