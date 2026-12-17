# Portfolio chat

Use Node 24 with OPENAI_API_KEY in the server environment. From the repository root run `node chat-backend/scripts/dev.mjs` and visit http://localhost:4173/. The server builds the client assets listed in assets.json, serves / and /chat, and handles POST /api/chat. No npm dependencies are needed.

To test, run `node chat-backend/scripts/build.mjs` then `node --test chat-backend/tests/*.test.mjs`. The build produces a standalone Worker ES module in chat-backend/dist/server/index.js. Bind OPENAI_API_KEY as a runtime secret. GitHub Pages alone cannot run this Worker. Keep the preview owner-only until public usage controls are configured.

The public portfolio excerpts and newsletter descriptions in worker/ are snapshots. Update these JSON files when publishing new writing. The browser caches a conversation per tab, including the speaker for each response. Raw attachments live in memory until removed, reset or reloaded. Requests include a maximum of eight prior exchanges and use store=false. Academic lookup uses public research indexes. Web search is available through the Responses API.
