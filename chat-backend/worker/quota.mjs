const DAY = 86_400_000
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
    // Bounded cleanup. The conditional UPSERT claims one attempt atomically.
    const [cleanup, claim] = await DB.batch([
      DB.prepare(`DELETE FROM chat_daily_quota WHERE rowid IN (
          SELECT rowid FROM chat_daily_quota WHERE expires_at_ms <= ? ORDER BY expires_at_ms LIMIT 250
        )`).bind(now),
      DB.prepare(`
        INSERT INTO chat_daily_quota (visitor_hash, expires_at_ms, attempts)
        VALUES (?, ?, 1)
        ON CONFLICT (visitor_hash) DO UPDATE SET attempts = attempts + 1
        WHERE attempts < 100
      `).bind(tag, midnight + DAY)
    ])
    if (!cleanup?.success || !claim?.success) return 'unavailable'
    if (claim.meta?.changes === 1) return 'ok'
    return claim.meta?.changes === 0 ? 'day' : 'unavailable'
  } catch {
    return 'unavailable'
  }
}
