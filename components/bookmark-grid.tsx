"use client"

import { useState } from "react"
import { BookmarkCard } from "./bookmark-card"
import { BookmarkFilter } from "./bookmark-filter"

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

const SAMPLE_BOOKMARKS: Bookmark[] = [
  {
    id: "1",
    title: "Next.js Documentation",
    url: "https://nextjs.org",
    description: "The React Framework for Production - Learn about App Router, Server Components, and deployment.",
    category: "Development",
    keywords: ["react", "framework", "web-development"],
    dateAdded: "2024-01-15",
    favicon: "🔗",
  },
  {
    id: "2",
    title: "Vercel AI SDK",
    url: "https://sdk.vercel.ai",
    description: "TypeScript toolkit for building AI apps - Comprehensive guide for integrating LLMs and AI models.",
    category: "AI & ML",
    keywords: ["ai", "typescript", "llm"],
    dateAdded: "2024-02-10",
    favicon: "🤖",
  },
  {
    id: "3",
    title: "Tailwind CSS",
    url: "https://tailwindcss.com",
    description: "Utility-first CSS framework - Learn responsive design, dark mode, and customization.",
    category: "Development",
    keywords: ["css", "design", "framework"],
    dateAdded: "2024-01-20",
    favicon: "🎨",
  },
  {
    id: "4",
    title: "TypeScript Handbook",
    url: "https://www.typescriptlang.org/docs",
    description: "Complete TypeScript documentation - Types, interfaces, advanced patterns, and best practices.",
    category: "Development",
    keywords: ["typescript", "programming", "types"],
    dateAdded: "2024-02-05",
    favicon: "📘",
  },
  {
    id: "5",
    title: "Product Hunt",
    url: "https://producthunt.com",
    description: "Discover the latest startups and products - Community-driven product discovery platform.",
    category: "Resources",
    keywords: ["startup", "products", "discovery"],
    dateAdded: "2024-02-08",
    favicon: "🚀",
  },
  {
    id: "6",
    title: "GitHub",
    url: "https://github.com",
    description: "Where the world builds software - Version control, collaboration, and open-source projects.",
    category: "Development",
    keywords: ["git", "version-control", "collaboration"],
    dateAdded: "2024-01-10",
    favicon: "💻",
  },
]

interface BookmarkGridProps {
  bookmarks?: Bookmark[]
}

export function BookmarkGrid({ bookmarks = SAMPLE_BOOKMARKS }: BookmarkGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")

  const safeBookmarks = Array.isArray(bookmarks) ? bookmarks : SAMPLE_BOOKMARKS

  const categories = Array.from(new Set(safeBookmarks.map((b) => b.category)))

  const filteredBookmarks = safeBookmarks.filter((bookmark) => {
    const matchesCategory = !selectedCategory || bookmark.category === selectedCategory
    const matchesSearch =
      !searchQuery ||
      bookmark.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bookmark.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bookmark.keywords.some((k) => k.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesCategory && matchesSearch
  })

  return (
    <div className="space-y-6">
      <BookmarkFilter
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <div>
        <p className="mb-4 text-sm text-muted-foreground">
          Showing {filteredBookmarks.length} of {safeBookmarks.length} bookmarks
        </p>
        <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredBookmarks.map((bookmark) => (
            <div key={bookmark.id} className="h-full flex">
              <BookmarkCard bookmark={bookmark} />
            </div>
          ))}
        </div>
        {filteredBookmarks.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-border bg-card/30 py-12">
            <p className="text-lg font-medium">No bookmarks found</p>
            <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
          </div>
        )}
      </div>
    </div>
  )
}
