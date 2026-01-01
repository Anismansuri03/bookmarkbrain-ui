"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Plus, X } from "lucide-react"

type AddBookmarkModalProps = {
  onAddBookmark?: (bookmark: any) => void
}

export function AddBookmarkModal({ onAddBookmark }: AddBookmarkModalProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    url: "",
    description: "",
    category: "Resources",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const newBookmark = {
      id: Date.now().toString(),
      title: formData.title,
      url: formData.url,
      description: formData.description,
      category: formData.category,
      keywords: [],
      dateAdded: new Date().toISOString(),
    }

    if (onAddBookmark) onAddBookmark(newBookmark)

    setFormData({ title: "", url: "", description: "", category: "Resources" })
    setIsOpen(false)
  }

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        className="gap-2 bg-foreground text-background hover:bg-foreground/90 font-semibold px-8"
      >
        <Plus className="h-5 w-5" />
        Add Bookmark
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-md">
          <div className="w-full max-w-md frosted-glass-lg rounded-2xl p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Add New Bookmark</h2>
              <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="h-8 w-8 rounded-lg">
                <X className="h-5 w-5" />
              </Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-3 block text-sm font-semibold text-foreground">Title</label>
                <input
                  type="text"
                  placeholder="Bookmark title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full frosted-glass-sm rounded-lg px-4 py-3 text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-white/30 transition-all"
                  required
                />
              </div>

              <div>
                <label className="mb-3 block text-sm font-semibold text-foreground">URL</label>
                <input
                  type="url"
                  placeholder="https://example.com"
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                  className="w-full frosted-glass-sm rounded-lg px-4 py-3 text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-white/30 transition-all"
                  required
                />
              </div>

              <div>
                <label className="mb-3 block text-sm font-semibold text-foreground">Description</label>
                <textarea
                  placeholder="What's this bookmark about?"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="h-24 w-full frosted-glass-sm rounded-lg px-4 py-3 text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-white/30 transition-all resize-none"
                  required
                />
              </div>

              <div>
                <label className="mb-3 block text-sm font-semibold text-foreground">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full frosted-glass-sm rounded-lg px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-white/30 transition-all"
                >
                  <option className="bg-background text-foreground">Development</option>
                  <option className="bg-background text-foreground">AI & ML</option>
                  <option className="bg-background text-foreground">Resources</option>
                  <option className="bg-background text-foreground">Design</option>
                  <option className="bg-background text-foreground">Other</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 frosted-glass frosted-glass-hover text-foreground border-white/15 font-medium"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-foreground text-background hover:bg-foreground/90 font-semibold"
                >
                  Add Bookmark
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
