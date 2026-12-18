import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import { claimQuota } from '../worker/quota.mjs'

const migration = readFileSync(new URL('../drizzle/0000_daily_quota.sql', import.meta.url), 'utf8')
const midnight = Date.parse('2026-12-18T00:00:00+09:00')

function database(t) {
  const sqlite = new DatabaseSync(':memory:')
  t.after(() => sqlite.close())
  sqlite.exec(migration)
  const DB = {
    prepare(sql) {
      const statement = sqlite.prepare(sql)
      return {bind: (...args) => () => /^SELECT/i.test(sql.trim())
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
const request = (ip, user, browser) => new Request('https://example.org/api/chat', {
  headers: {
    ...(browser ? {'X-Chat-Visitor':browser} : {}),
    ...(ip ? { 'cf-connecting-ip': ip } : {}),
    ...(user ? { 'oai-authenticated-user-id': user } : {})
  }
})
const attempts = (n, fn) => Promise.all(Array.from({length: n}, (_, i) => fn(i)))

const browserA = 'a1b2'.repeat(8)
const browserB = 'c3d4'.repeat(8)
const sameIP = '192.0.2.2'

test('100 concurrent requests per browser, no minute limit or shared cap', async t => {
  const {env, rows} = database(t)
  const permit = (id, ms = 0, ip = sameIP) => claimQuota(request(ip, null, id), {...env}, midnight + ms)
  const results = await attempts(260, i => permit(i % 2 ? browserA : browserB))
  for (const parity of [0, 1]) {
    const perBrowser = results.filter((_, i) => i % 2 === parity)
    assert.equal(perBrowser.filter(s => s === 'ok').length, 100)
    assert.equal(perBrowser.filter(s => s === 'day').length, 30)
  }
  assert.equal(await permit(browserA.toUpperCase(), 5_000, '192.0.2.3'), 'day')
  assert.equal(await permit(browserB, 86_399_999), 'day')
  assert.equal(rows().length, 2)
  for (const row of rows()) {
    assert.equal(row.attempts, 100)
    assert.equal(row.expires_at_ms, midnight + 86_400_000)
    assert.match(row.visitor_hash, /^[a-f0-9]{64}$/)
  }
  assert.equal(JSON.stringify(rows()).includes(sameIP), false)
  assert.equal(JSON.stringify(rows()).includes(browserA), false)
})

test('KST midnight resets immediately, expires old rows and rotates pseudonyms', async t => {
  const {env, rows} = database(t)
  const permit = ms => claimQuota(request(sameIP, null, browserA), env, midnight + ms)
  assert.ok((await attempts(100, () => permit(-1))).every(s => s === 'ok'))
  assert.equal(await permit(-1), 'day')
  const oldTag = rows()[0].visitor_hash
  assert.equal(await permit(0), 'ok')
  assert.equal(rows().length, 1)
  assert.equal(rows()[0].attempts, 1)
  assert.notEqual(rows()[0].visitor_hash, oldTag)
})

test('signed-in user and IP fallbacks when visitor ID is absent or malformed', async t => {
  const {env, rows} = database(t)
  const user = 'example-authenticated-visitor'
  const results = await attempts(5, i => claimQuota(request('192.0.2.' + i, user), env, midnight))
  assert.ok(results.every(s => s === 'ok'))
  assert.equal(rows().length, 1)
  assert.equal(rows()[0].attempts, 5)
  assert.equal(await claimQuota(request('192.0.2.6', 'another'), env, midnight), 'ok')
  assert.equal(JSON.stringify(rows()).includes(user), false)
  const unknown = await attempts(6, i => claimQuota(request(sameIP, null, 'invalid-' + i), env, midnight))
  assert.ok(unknown.every(s => s === 'ok'))
  assert.equal(rows().length, 3)
  assert.equal(await claimQuota(request('192.0.2.8'), env, midnight), 'ok')
  assert.equal(rows().length, 4)
})

test('missing bindings and D1 failures return unavailable', async t => {
  const {env} = database(t)
  assert.equal(await claimQuota(request(), {}), 'unavailable')
  assert.equal(await claimQuota(request(), {...env, QUOTA_SALT: ''}), 'unavailable')
  assert.equal(await claimQuota(request(), env, NaN), 'unavailable')
  env.DB.batch = async () => { throw Error('offline') }
  assert.equal(await claimQuota(request(), env), 'unavailable')
})
