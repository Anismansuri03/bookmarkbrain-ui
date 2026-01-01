/* Cloudflare Worker: simple bookmarks API + semantic rerank scaffolding
   - Bind D1 database as `DB` in wrangler.toml
   - Requires Cloudflare Workers AI access for embeddings (optional)
*/

import { json } from 'itty-router-extras'

const CANDIDATE_LIMIT = 200

async function insertBookmark(db, b) {
  const q = `INSERT INTO bookmarks (id,url,title,description,tags,category,folders,embedding) VALUES (?,?,?,?,?,?,?,?)`
  await db.prepare(q).bind(b.id, b.url, b.title, b.description, b.tags || '', b.category || '', b.folders || '', b.embedding || null).run()
}

async function fetchRecent(db, limit = 50) {
  const r = await db.prepare('SELECT * FROM bookmarks ORDER BY created_at DESC LIMIT ?').bind(limit).all()
  return r.results
}

async function keywordSearch(db, qstr, limit = CANDIDATE_LIMIT) {
  const like = `%${qstr}%`
  const q = `SELECT id,url,title,description,tags,category,folders,embedding FROM bookmarks WHERE title LIKE ? OR description LIKE ? OR tags LIKE ? ORDER BY created_at DESC LIMIT ?`
  const r = await db.prepare(q).bind(like, like, like, limit).all()
  return r.results || []
}

// Simple cosine similarity on arrays stored as JSON strings
function cosineSimilarity(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return -1
  let dot = 0, na = 0, nb = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    na += a[i] * a[i]
    nb += b[i] * b[i]
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1)
}

// Simple local deterministic embedding as a fallback/prototype.
// Replace this with Cloudflare Workers AI or OpenAI when available.
async function getEmbedding(text) {
  if (!text) return null

  // Prefer a real embedding provider if configured (OPENAI_API_KEY).
  // If not configured, fall back to a deterministic local embedding for prototype/testing.
  try {
    if (typeof OPENAI_API_KEY !== 'undefined' && OPENAI_API_KEY) {
      // Call OpenAI embeddings API. Set the secret via `wrangler secret put OPENAI_API_KEY`.
      const resp = await fetch('https://api.openai.com/v1/embeddings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({ model: 'text-embedding-3-small', input: text }),
      })
      if (resp.ok) {
        const j = await resp.json()
        const data = j.data && j.data[0] && j.data[0].embedding
        if (Array.isArray(data)) return data
      }
    }
  } catch (e) {
    console.warn('OpenAI embedding call failed, falling back to local embedding', e)
  }

  // Local deterministic embedding fallback (64-d)
  const dim = 64
  const vec = new Array(dim).fill(0)
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i)
    const idx = (c + i) % dim
    vec[idx] += (c % 13) + 1
  }
  const norm = Math.sqrt(vec.reduce((s, v) => s + v * v, 0)) || 1
  return vec.map((v) => v / norm)
}

addEventListener('fetch', (e) => {
  return e.respondWith(handleRequest(e.request))
})

async function handleRequest(request) {
  const url = new URL(request.url)
  const path = url.pathname

  try {
    if (request.method === 'POST' && path === '/api/bookmarks') {
      const body = await request.json()
      const id = body.id || Date.now().toString()
      const bookmark = {
        id,
        url: body.url || '',
        title: body.title || '',
        description: body.description || '',
        tags: (body.tags && (Array.isArray(body.tags) ? body.tags.join(',') : body.tags)) || '',
        category: body.category || 'Resources',
        folders: body.folders || '',
        embedding: null,
      }
      await insertBookmark(DB, bookmark)
      // compute embedding (local fallback) and store it
      try {
        const txt = [bookmark.title, bookmark.description, bookmark.tags].filter(Boolean).join(' ')
        const emb = await getEmbedding(txt)
        if (emb) {
          await DB.prepare('UPDATE bookmarks SET embedding = ? WHERE id = ?').bind(JSON.stringify(emb), id).run()
          bookmark.embedding = JSON.stringify(emb)
        }
      } catch (e) {
        console.warn('embedding store failed', e)
      }

      return json({ ok: true, bookmark })
    }

    if (request.method === 'GET' && path === '/api/bookmarks') {
      const results = await fetchRecent(DB, 100)
      return json({ ok: true, results })
    }

    if (request.method === 'POST' && path === '/api/search') {
      const body = await request.json()
      const q = (body.q || '').trim()
      if (!q) return json({ ok: true, results: [] })

      // Step 1: keyword candidate search
      const candidates = await keywordSearch(DB, q, CANDIDATE_LIMIT)

      // Step 2: if we have embeddings and the Worker can compute query embedding, rerank
      let queryEmbedding = null
      try {
        queryEmbedding = await getEmbedding(q)
      } catch (err) {
        console.warn('embedding failed', err)
      }

      if (queryEmbedding) {
        const scored = candidates.map((c) => {
          try {
            const emb = c.embedding ? JSON.parse(c.embedding) : null
            const score = emb ? cosineSimilarity(emb, queryEmbedding) : 0
            return { ...c, score }
          } catch (e) {
            return { ...c, score: 0 }
          }
        })
        scored.sort((a, b) => b.score - a.score)
        return json({ ok: true, results: scored.slice(0, 50) })
      }

      return json({ ok: true, results: candidates.slice(0, 50) })
    }

    // endpoint to compute embeddings for records missing them
    if (request.method === 'POST' && path === '/api/embeddings/compute-missing') {
      // optional ?limit= on query
      const urlp = new URL(request.url)
      const limit = Number(urlp.searchParams.get('limit') || 100)
      const rows = await DB.prepare('SELECT id,title,description,tags FROM bookmarks WHERE embedding IS NULL OR embedding = "" LIMIT ?').bind(limit).all()
      const results = rows.results || []
      let updated = 0
      for (const r of results) {
        try {
          const txt = [r.title, r.description, r.tags].filter(Boolean).join(' ')
          const emb = await getEmbedding(txt)
          if (emb) {
            await DB.prepare('UPDATE bookmarks SET embedding = ? WHERE id = ?').bind(JSON.stringify(emb), r.id).run()
            updated++
          }
        } catch (e) {
          console.warn('embed fail for', r.id, e)
        }
      }
      return json({ ok: true, updated })
    }

    return new Response('Not found', { status: 404 })
  } catch (err) {
    return json({ ok: false, error: String(err) }, { status: 500 })
  }
}
