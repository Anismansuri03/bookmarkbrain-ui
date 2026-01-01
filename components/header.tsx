"use client"

import type React from "react"

import { Search, Settings, Bell, Download, FileUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useRef } from "react"

interface HeaderProps {
  onImportBookmarks?: (bookmarks: any[]) => void
  onSearch?: (q: string) => void
}

export function Header({ onImportBookmarks, onSearch }: HeaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const searchTimer = useRef<number | null>(null)

  const handleDownloadExtension = () => {
    alert("Browser extension coming soon! You'll be able to save bookmarks directly from any webpage.")
  }

  const handleImportBookmarks = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const text = await file.text()
      const parser = new DOMParser()
      const doc = parser.parseFromString(text, "text/html")

      const links = doc.querySelectorAll("a")
      const importedBookmarks = Array.from(links).map((link) => ({
        title: link.textContent || "Untitled",
        url: link.href,
        dateAdded: link.getAttribute("add_date")
          ? new Date(Number.parseInt(link.getAttribute("add_date") || "0") * 1000).toISOString()
          : new Date().toISOString(),
        tags: link.getAttribute("tags") || "",
      }))

      if (onImportBookmarks) {
        onImportBookmarks(importedBookmarks)
      }
      alert(`Successfully imported ${importedBookmarks.length} bookmarks!`)
    } catch (error) {
      console.error("Error importing bookmarks:", error)
      alert("Error importing bookmarks. Please check the file format.")
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  return (
    <header className="frosted-glass sticky top-0 z-40 border-b border-white/10">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-8">
        {/* Logo */}
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl frosted-glass-sm glow-effect">
            <span className="font-bold text-lg text-foreground">B</span>
          </div>
          <div>
            <span className="text-lg font-semibold tracking-tight">Bookmark Brain</span>
            <p className="text-xs text-muted-foreground">Intelligence Hub</p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="flex-1 px-12">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search bookmarks, keywords, categories..."
              onChange={(e) => {
                const v = e.target.value
                if (searchTimer.current) window.clearTimeout(searchTimer.current)
                searchTimer.current = window.setTimeout(() => {
                  if (onSearch) onSearch(v)
                }, 300)
              }}
              className="w-full frosted-glass-sm px-12 py-3 text-sm placeholder-muted-foreground focus:border-white/20 focus:outline-none focus:ring-1 focus:ring-white/20 transition-all rounded-lg"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDownloadExtension}
            title="Download browser extension"
            className="frosted-glass-hover rounded-lg"
          >
            <Download className="h-5 w-5" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => fileInputRef.current?.click()}
            title="Import bookmarks from HTML file"
            className="frosted-glass-hover rounded-lg"
          >
            <FileUp className="h-5 w-5" />
          </Button>
          <input ref={fileInputRef} type="file" accept=".html" onChange={handleImportBookmarks} className="hidden" />

          <Button variant="ghost" size="icon" className="frosted-glass-hover rounded-lg">
            <Bell className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="frosted-glass-hover rounded-lg">
            <Settings className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  )
}
