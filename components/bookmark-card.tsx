"use client"

import { Star, ExternalLink, Trash2, Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"

interface BookmarkCardProps {
  bookmark: {
    id: string
    title: string
    url: string
    description: string
    category: string
    keywords: string[]
    dateAdded: string
    favicon?: string
  }
}

export function BookmarkCard({ bookmark }: BookmarkCardProps) {
  const [isFavorited, setIsFavorited] = useState(false)
  const [isCopied, setIsCopied] = useState(false)

  const handleCopyUrl = async () => {
    await navigator.clipboard.writeText(bookmark.url)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 2000)
  }

  return (
    <div className="group frosted-glass frosted-glass-hover flex flex-col h-full rounded-2xl p-6 transition-all duration-300 hover:bg-white/6 overflow-hidden min-w-0">
      <div className="mb-5 flex items-start justify-between">
        <div className="flex items-center gap-4 flex-1">
          <div className="text-3xl flex-shrink-0">{bookmark.favicon || "🔗"}</div>
          <div className="flex-1 min-w-0">
            <h3 className="line-clamp-2 font-semibold leading-tight text-foreground text-base break-words">{bookmark.title}</h3>
            <p className="text-xs text-muted-foreground mt-2 truncate break-all">{bookmark.url}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 opacity-60 transition-opacity group-hover:opacity-100 flex-shrink-0"
          onClick={() => setIsFavorited(!isFavorited)}
        >
          <Star className={`h-4 w-4 ${isFavorited ? "fill-foreground text-foreground" : "text-muted-foreground"}`} />
        </Button>
      </div>

      <p className="mb-5 line-clamp-2 text-sm text-muted-foreground leading-relaxed flex-1 break-words">{bookmark.description}</p>

      <div className="mb-5 flex flex-wrap gap-2">
        {bookmark.keywords.slice(0, 3).map((keyword) => (
          <span
            key={keyword}
            className="inline-flex items-center rounded-full frosted-glass-sm px-3 py-1.5 text-xs font-medium text-foreground/80"
          >
            {keyword}
          </span>
        ))}
        {bookmark.keywords.length > 3 && (
          <span className="inline-flex items-center text-xs text-muted-foreground">
            +{bookmark.keywords.length - 3}
          </span>
        )}
      </div>

      <div className="mb-5 flex items-center justify-between text-xs text-muted-foreground">
        <span className="frosted-glass-sm px-3 py-1.5 rounded-full font-medium text-foreground/70">
          {bookmark.category}
        </span>
        <span>{new Date(bookmark.dateAdded).toLocaleDateString()}</span>
      </div>

      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1 frosted-glass frosted-glass-hover text-foreground border-white/15 bg-transparent text-xs"
          onClick={handleCopyUrl}
        >
          {isCopied ? (
            <>✓ Copied</>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy
            </>
          )}
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="flex-1 frosted-glass frosted-glass-hover text-foreground border-white/15 bg-transparent text-xs"
          onClick={() => window.open(bookmark.url, "_blank")}
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Open
        </Button>
        <Button variant="ghost" size="icon" className="h-9 w-9 frosted-glass-hover rounded-lg">
          <Trash2 className="h-4 w-4 text-muted-foreground" />
        </Button>
      </div>
    </div>
  )
}
