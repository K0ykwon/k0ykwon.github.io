const portfolioOrigin = 'https://k0ykwon.github.io'

function withCors(response) {
  const headers = new Headers(response.headers)
  headers.set('Vary', 'Origin')
  headers.set('Access-Control-Allow-Origin', portfolioOrigin)
  headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS')
  headers.set('Access-Control-Allow-Headers', 'Content-Type, X-Chat-Visitor')
  headers.set('Access-Control-Max-Age', '600')
  return new Response(response.body, { status: response.status, headers })
}

export default {
  async fetch(request, env, context) {
    const path = new URL(request.url).pathname
    if (path === '/' && ['GET','HEAD'].includes(request.method)) {
      return Response.redirect(portfolioOrigin + '/', 302)
    }
    if (path !== '/api/chat') return fail('missing', 404)
    if (request.headers.get('Origin') !== portfolioOrigin) return fail('origin', 403)
    if (request.method === 'OPTIONS') {
      return withCors(new Response(null, {status: 204, headers: cacheControl}))
    }
    if (request.method !== 'POST') return withCors(fail('method', 405))
    if (!/^[a-f0-9]{32}$/.test(request.headers.get('X-Chat-Visitor') || '')) {
      return withCors(fail('invalid'))
    }
    try {
      return withCors(await chat(request, env, { origin: portfolioOrigin, claimQuota, context }))
    } catch {
      return withCors(fail('unavailable', 503))
    }
  }
}
