/// <reference types="node" />
import { DatabaseSync } from 'node:sqlite'
import type { Env, Stmt } from '../server/index'

/** قاعدة D1 فوق SQLite المدمجة في Node */
export const d1 = (db = new DatabaseSync(':memory:')): Env['DB'] => {
  const stmt = (s: string, v: unknown[] = []): Stmt & { go(): unknown } => ({
    bind: (...x) => stmt(s, x), go: () => db.prepare(s).run(...(v as [])),
    first: async <T,>() => ((db.prepare(s).get(...(v as [])) as T) ?? null), all: async <T,>() => ({ results: db.prepare(s).all(...(v as [])) as T[] }),
    run: async () => ({ meta: { changes: Number(db.prepare(s).run(...(v as [])).changes) } }),
  })
  return { prepare: (s) => stmt(s), batch: async (xs) => { db.exec('BEGIN'); try { const r = xs.map((x) => (x as ReturnType<typeof stmt>).go()); db.exec('COMMIT'); return r } catch (e) { db.exec('ROLLBACK'); throw e } } }
}
