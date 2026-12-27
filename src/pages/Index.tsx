import { INDEX } from '../lib/lessons'
import { Rich, slug } from '../ui/bits'

export const IndexPage = () => <><header className="top"><h1>فهرس الملخص</h1><p>كل صفحة من صفحات الملخص الـ {INDEX.length}، وأين تجد محتواها في التطبيق.</p></header><ol className="index">{INDEX.map((p) => <li key={p.n}><b>ص {p.n}</b><span><Rich s={p.title} /></span><div>{p.at.map((a) => <a key={a.lesson + a.h} href={`#lesson-${a.lesson}${a.h >= 0 ? `/${slug(a.h)}` : ''}`}><Rich s={a.title} /></a>)}</div></li>)}</ol></>
