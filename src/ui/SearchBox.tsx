import { useState } from 'react'
import { go } from '../lib/route'
import { Form, Icon } from './bits'

export const link = (q: string) => `search/${encodeURIComponent(q)}`
/** خانة البحث وحدها: في الرئيسية */
export function SearchBox() {
  const [q, setQ] = useState('')
  return <Form className="sform" send={() => { go(q.trim() ? link(q.trim()) : 'search') }}><Icon n="search" /><input type="search" id="hq" value={q} onChange={(x) => setQ(x.target.value)} placeholder="ابحث: قانون، تجربة، برهان، تمرين…" aria-label="ابحث في كل المحتوى" /><button className="btn sm">ابحث</button></Form>
}
