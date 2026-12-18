# Portfolio chat

Use Node 24 with OPENAI_API_KEY in the server environment. From the repository root run `node chat-backend/scripts/dev.mjs` and visit http://localhost:4173/. The server builds the client assets listed in assets.json, serves / and /chat, and handles POST /api/chat. No npm dependencies are needed.

To test, run `node chat-backend/scripts/build.mjs` then `node --test chat-backend/tests/*.test.mjs`. The build produces a standalone Worker ES module in chat-backend/dist/server/index.js. Bind OPENAI_API_KEY as a runtime secret. The private preview remains separate from the public API.

## Public portfolio

GitHub Pages serves the static interface. On https://k0ykwon.github.io the browser calls the separately deployed API at https://youngkwon-chat-api.serenelion.chatgpt.site/api/chat. All other hosts use the same-origin /api/chat route. Run `node chat-backend/scripts/build-api.mjs` for a standalone API bundle in chat-backend/dist/api/index.js. Deploy the API separately when the server or corpus changes. Set OPENAI_API_KEY and a stable random QUOTA_SALT as server secrets, bind a D1 database as DB and apply the migrations under drizzle/ before serving requests. Keep secret values out of the repository and static assets.

The public endpoint counts up to 10 valid attempts in any rolling 60 seconds and 100 per Korean calendar day for each anonymous browser. The minute window continues across midnight. It reserves a slot before contacting any upstream service, including when that request later fails or is cancelled. Invalid messages, preflight requests and attempts rejected by either limit are free. There is no shared daily cap. The browser stores a random identifier separately from tab history. Clearing storage or using a different profile gives the visitor a new identity. The database keeps a daily keyed hash, a count and an expiry time. The rolling window also records a random request ID, the daily hash and the time of each accepted attempt for 60 seconds. Expired records are removed in batches on new requests.

The public portfolio excerpts and newsletter descriptions in worker/ are snapshots. Update these JSON files when publishing new writing. The browser caches a conversation per tab, including the speaker for each response. Raw attachments live in memory until removed, reset or reloaded. Requests include a maximum of eight prior exchanges and use store=false. Academic lookup uses public research indexes. Web search is available through the Responses API.
