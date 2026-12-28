import { createRoot } from 'react-dom/client'
import '@fontsource-variable/readex-pro/wght.css'
import '@fontsource-variable/noto-naskh-arabic/wght.css'
import 'katex/dist/katex.min.css'
import './styles.css'
import './sheet.css'
import './coach.css'
import './tools.css'
import './pay.css'
import './teacher.css'
import './paper.css'
import './teach.css'
import './bac.css'
import './profs.css'
import './live.css'
import App from './App'
createRoot(document.getElementById('root')!).render(<App />)
// حفظ كل الملفات للعمل دون إنترنت يبدأ بعد ظهور الصفحة، حتى لا ينافسها على الاتصال
if (import.meta.env.PROD && 'serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
  const keep = () => setTimeout(() => { try { navigator.serviceWorker.register('./sw.js').catch(() => { /* غير مسموح في هذا السياق: التطبيق يعمل دون وضع عدم الاتصال */ }) } catch { /* مثل ما سبق */ } }, 3000)
  if (document.readyState === 'complete') keep(); else addEventListener('load', keep, { once: true })
}
