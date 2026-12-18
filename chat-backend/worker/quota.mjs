const DAY = 86_400_000
const MINUTE = 60_000
const KST = 9 * 3_600_000
const encoder = new TextEncoder()

async function visitorTag(request, salt, midnight) {
  const browser = request.headers.get('x-chat-visitor')
  const user = request.headers.get('oai-authenticated-user-id')
  const identity = /^[a-f0-9]{32}$/i.test(browser || '') ? 'browser:' + browser.toLowerCase()
    : user ? 'user:' + user : 'ip:' + (request.headers.get('cf-connecting-ip') || 'unknown')
  const key = await crypto.subtle.importKey(
    'raw', encoder.encode(salt), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const bytes = await crypto.subtle.sign('HMAC', key, encoder.encode(midnight + '/' + identity))
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('')
}

// Each browser gets a fresh pseudonym and 100 attempts at midnight in Korea.
// Count approved upstream attempts, including those that fail or are cancelled.
export async function claimQuota(request, env, now = Date.now()) {
  try {
    const { DB, QUOTA_SALT } = env
    if (!DB || typeof QUOTA_SALT !== 'string' || !QUOTA_SALT.trim() || !Number.isSafeInteger(now)) return 'unavailable'
    const midnight = Math.floor((now + KST) / DAY) * DAY - KST
    const tag = await visitorTag(request, QUOTA_SALT, midnight)
    const cutoff = now - MINUTE
    // Preserve the rolling window across the daily change of pseudonym.
    const previous = cutoff < midnight ? await visitorTag(request, QUOTA_SALT, midnight - DAY) : tag
    const id = crypto.randomUUID()

    // D1 runs the batch in one transaction. Only an admitted minute slot
    // can increment the daily counter, even if multiple tabs send at once.
    const results = await DB.batch([
      DB.prepare(`DELETE FROM chat_daily_quota WHERE rowid IN (
          SELECT rowid FROM chat_daily_quota WHERE expires_at_ms <= ? ORDER BY expires_at_ms LIMIT 250
        )`).bind(now),
      DB.prepare(`DELETE FROM chat_minute_quota WHERE rowid IN (
          SELECT rowid FROM chat_minute_quota WHERE at_ms <= ? ORDER BY at_ms LIMIT 250
        )`).bind(cutoff),
      DB.prepare(`SELECT attempts FROM chat_daily_quota WHERE visitor_hash = ?`).bind(tag),
      DB.prepare(`
        INSERT INTO chat_minute_quota (claim_id, visitor_hash, at_ms)
        SELECT ?, ?, ?
        WHERE NOT EXISTS (
          SELECT 1 FROM chat_daily_quota WHERE visitor_hash = ? AND attempts >= 100
        ) AND (
          SELECT COUNT(*) FROM chat_minute_quota
          WHERE visitor_hash IN (?, ?) AND at_ms > ?
        ) < 10
      `).bind(id, tag, now, tag, tag, previous, cutoff),
      DB.prepare(`
        INSERT INTO chat_daily_quota (visitor_hash, expires_at_ms, attempts)
        SELECT visitor_hash, ?, 1 FROM chat_minute_quota WHERE claim_id = ?
        ON CONFLICT (visitor_hash) DO UPDATE SET attempts = attempts + 1
      `).bind(midnight + DAY, id)
    ])
    if (results.length !== 5 || results.some(result => !result?.success)) return 'unavailable'
    const [, , prior, slot, daily] = results
    if (slot.meta?.changes === 1 && daily.meta?.changes === 1) return 'ok'
    if (slot.meta?.changes !== 0 || daily.meta?.changes !== 0) return 'unavailable'
    return prior.results[0]?.attempts >= 100 ? 'day' : 'minute'
  } catch {
    return 'unavailable'
  }
}
