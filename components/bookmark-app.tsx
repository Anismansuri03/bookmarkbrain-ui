"use client"

import { useEffect, useState } from "react"
import { Header } from "./header"
import { BookmarkGrid } from "./bookmark-grid"
import { AddBookmarkModal } from "./add-bookmark-modal"

interface Bookmark {
  id: string
  title: string
  url: string
  description: string
  category: string
  keywords: string[]
  dateAdded: string
  favicon?: string
}

export function BookmarkApp() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])

  const API_BASE = typeof process !== 'undefined' && process.env.NEXT_PUBLIC_BOOKMARK_API ? process.env.NEXT_PUBLIC_BOOKMARK_API : ''

  useEffect(() => {
    // load from server first, fallback to localStorage
    let did = false
    const url = API_BASE ? `${API_BASE}/api/bookmarks` : '/api/bookmarks'
    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        if (data && data.results && Array.isArray(data.results)) {
          setBookmarks(data.results)
          did = true
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!did) {
          try {
            const raw = localStorage.getItem('bookmarks')
            if (raw) setBookmarks(JSON.parse(raw))
          } catch (e) {
            console.error('Failed to load bookmarks from localStorage', e)
          }
        }
      })
  }, [API_BASE])


  useEffect(() => {
    try {
      localStorage.setItem('bookmarks', JSON.stringify(bookmarks))
    } catch (e) {
      console.error('Failed to save bookmarks to localStorage', e)
    }
  }, [bookmarks])

  const addBookmark = async (b: Bookmark) => {
    // optimistic update
    setBookmarks((prev) => [b, ...prev])
    try {
      const url = API_BASE ? `${API_BASE}/api/bookmarks` : '/api/bookmarks'
      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(b),
      })
    } catch (e) {
      console.error('Failed to persist bookmark to server', e)
    }
  }

  const importBookmarks = async (items: any[]) => {
    const mapped = items.map((it, idx) => ({
      id: (Date.now() + idx).toString(),
      title: it.title || 'Untitled',
      url: it.url || it.href || '',
      description: it.description || '',
      category: it.category || 'Resources',
      keywords: it.tags ? String(it.tags).split(',').map((s: string) => s.trim()) : [],
      dateAdded: it.dateAdded || new Date().toISOString(),
    }))
    setBookmarks((prev) => [...mapped, ...prev])
    // post imported bookmarks to server in background
    try {
      const url = API_BASE ? `${API_BASE}/api/bookmarks` : '/api/bookmarks'
      await Promise.all(
        mapped.map((m) =>
          fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(m),
          })
        )
      )
    } catch (e) {
      console.error('Failed to import bookmarks to server', e)
    }
  }

  return (
    <div>
      <Header
        onImportBookmarks={importBookmarks}
        onSearch={async (q: string) => {
          try {
            if (!q || q.trim() === '') {
              // reload recent
              const r = await fetch('/api/bookmarks')
              const j = await r.json()
              if (j && j.results) setBookmarks(j.results)
              return
            }
            const resp = await fetch('/api/search', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ q }),
            })
            const data = await resp.json()
            if (data && data.results) setBookmarks(data.results)
          } catch (e) {
            console.error('search failed', e)
          }
        }}
      />
      <div className="mx-auto max-w-6xl px-6 py-12 lg:px-8">
        <div className="flex flex-col gap-12 items-center text-center">
          <div className="flex flex-col gap-4 max-w-2xl">
            <h1 className="text-balance text-5xl sm:text-6xl font-bold tracking-tight leading-tight">
              Your bookmark intelligence hub
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Organize, understand, and rediscover your web bookmarks with smart categorization and instant search
            </p>
          </div>

          <BookmarkGrid bookmarks={bookmarks.length ? bookmarks : []} />

          <div className="pb-8">
            <AddBookmarkModal onAddBookmark={addBookmark} />
          </div>
        </div>
      </div>
    </div>
  )
}
