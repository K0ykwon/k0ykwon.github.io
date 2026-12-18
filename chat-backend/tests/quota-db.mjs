import { DatabaseSync } from 'node:sqlite'
import { readFileSync, readdirSync } from 'node:fs'
const drizzle = new URL('../drizzle/', import.meta.url)
const migrations = readdirSync(drizzle).filter(path => path.endsWith('.sql')).sort()
  .map(path => readFileSync(new URL(path, drizzle), 'utf8'))

export function database(t) {
  const sqlite = new DatabaseSync(':memory:')
  t.after(() => sqlite.close())
  for (const sql of migrations) sqlite.exec(sql)
  const DB = {
    prepare(sql) {
      const statement = sqlite.prepare(sql)
      return {bind: (...args) => () => statement.columns().length
        ? {success: true, results: statement.all(...args)}
        : {success: true, meta: statement.run(...args)}}
    },
    async batch(queries) {
      sqlite.exec('BEGIN')
      try {
        const results = queries.map(query => query())
        sqlite.exec('COMMIT')
        return results
      } catch (error) {
        sqlite.exec('ROLLBACK')
        throw error
      }
    }
  }
  return {
    env: { DB, QUOTA_SALT: 'unit-test-placeholder' },
    rows: () => sqlite.prepare('SELECT * FROM chat_daily_quota').all()
  }
}
