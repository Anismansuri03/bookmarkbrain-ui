Cloudflare Worker scaffold for Bookmark Brain

Files:
- wrangler.toml -> Wrangler config (D1 binding `DB`)
- migrations/001_create_bookmarks.sql -> D1 migration
- src/index.js -> Worker API implementing /api/bookmarks and /api/search

Deploy steps (quick):
1. Install Wrangler: `npm install -g wrangler`
2. Login: `wrangler login`
3. Create D1 database in Cloudflare Dashboard or via `wrangler d1` commands.
4. Set `database_name` in `wrangler.toml` to your D1 database name.
5. Run migrations to create the `bookmarks` table:

```bash
# example using wrangler d1 (requires wrangler >= 2.0):
wrangler d1 execute --database bookmark_brain_db "$(cat workers/migrations/001_create_bookmarks.sql)"
```

6. (Optional) If you want higher-quality embeddings from OpenAI, store an API key with:

```bash
wrangler secret put OPENAI_API_KEY
```

7. `wrangler publish` to deploy the Worker.

Frontend configuration
- Set `NEXT_PUBLIC_BOOKMARK_API` in your Next.js environment to your deployed worker URL, for example:

	- PowerShell (temporary for session):
		```powershell
		$env:NEXT_PUBLIC_BOOKMARK_API = "https://bookmark-api.hackerlol383.workers.dev"
		npm run dev
		```

	- Or add to `.env.local` in the Next.js project root:
		```env
		NEXT_PUBLIC_BOOKMARK_API=https://bookmark-api.hackerlol383.workers.dev
		```

	The frontend will use the Worker endpoint when this variable is set; otherwise it will attempt relative `/api/*` endpoints.

Secrets & AI:
- To enable Workers AI embeddings, configure credentials in Cloudflare and update `getEmbedding` in `src/index.js`.
