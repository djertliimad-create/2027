/** مدخل Cloudflare: الخادم ومعه الخزنة. مجلد vault/ يكتبه npm run build:server، ولا يدخل في الملفات العامة ولا في المستودع */
import VAULT from '../vault/index.js'
import app, { type Env } from './index'
export default { fetch: (r: Request, e: Env) => app.fetch(r, { ...e, VAULT }) }
