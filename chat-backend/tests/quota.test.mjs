import { test } from 'node:test'
import assert from 'node:assert/strict'
import {database} from './quota-db.mjs'
import { claimQuota } from '../worker/quota.mjs'

const midnight = Date.parse('2026-12-18T00:00:00+09:00')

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

test('concurrent browsers on a single IP each get 10 per rolling minute and 100 per day', async t => {
  const {env, rows} = database(t)
  const permit = (id, ms, ip = sameIP) => claimQuota(request(ip, null, id), {...env}, midnight + ms)
  for (let burst = 0; burst < 10; burst++) {
    const ms = burst * 60_000
    const results = await attempts(32, i => permit(i % 2 ? browserA : browserB, ms))
    for (const parity of [0, 1]) {
      const perBrowser = results.filter((_, i) => i % 2 === parity)
      assert.equal(perBrowser.filter(s => s === 'ok').length, 10)
      assert.equal(perBrowser.filter(s => s === (burst === 9 ? 'day' : 'minute')).length, 6)
    }
    assert.equal(rows().length, 2)
    for (const row of rows()) assert.equal(row.attempts, 10 * (burst + 1))
  }
  assert.equal(await permit(browserA.toUpperCase(), 600_000, '192.0.2.3'), 'day')
  assert.equal(await permit(browserB, 86_399_999), 'day')
  for (const row of rows()) {
    assert.equal(row.attempts, 100)
    assert.equal(row.expires_at_ms, midnight + 86_400_000)
    assert.match(row.visitor_hash, /^[a-f0-9]{64}$/)
  }
  assert.equal(JSON.stringify(rows()).includes(sameIP), false)
  assert.equal(JSON.stringify(rows()).includes(browserA), false)
})

test('each slot reopens at exactly 60 seconds and rejections consume neither quota', async t => {
  const {env, rows} = database(t)
  const permit = ms => claimQuota(request(sameIP, null, browserA), env, midnight + 30_000 + ms)
  assert.equal(await permit(0), 'ok')
  assert.ok((await attempts(9, () => permit(1_000))).every(s => s === 'ok'))
  assert.equal(await permit(1_001), 'minute')
  assert.equal(await permit(59_999), 'minute')
  assert.equal(rows()[0].attempts, 10)
  assert.equal(await permit(60_000), 'ok')
  assert.equal(await permit(60_999), 'minute')
  assert.ok((await attempts(9, () => permit(61_000))).every(s => s === 'ok'))
  assert.equal(await permit(61_000), 'minute')
  assert.equal(rows()[0].attempts, 20)
})

test('KST midnight resets daily counters and rotates hashes while preserving the last 60 seconds', async t => {
  const {env, rows} = database(t)
  const permit = ms => claimQuota(request(sameIP, null, browserA), env, midnight + ms)
  for (let burst = 9; burst >= 0; burst--) {
    assert.ok((await attempts(10, () => permit(-1 - burst * 60_000))).every(s => s === 'ok'))
  }
  assert.equal(await permit(-1), 'day')
  const oldTag = rows()[0].visitor_hash
  assert.equal(await permit(0), 'minute')
  assert.equal(await permit(59_998), 'minute')
  assert.equal(await permit(59_999), 'ok')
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
