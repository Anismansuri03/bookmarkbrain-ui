"use client"

import { Button } from "@/components/ui/button"
import { X } from "lucide-react"

interface BookmarkFilterProps {
  categories: string[]
  selectedCategory: string | null
  onSelectCategory: (category: string | null) => void
  searchQuery: string
  onSearchChange: (query: string) => void
}

export function BookmarkFilter({
  categories,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
}: BookmarkFilterProps) {
  return (
    <div className="space-y-4 rounded-lg border border-border bg-card/30 p-4">
      <div>
        <h3 className="mb-3 text-sm font-semibold">Categories</h3>
        <div className="flex flex-wrap gap-2">
          <Button variant={!selectedCategory ? "default" : "outline"} size="sm" onClick={() => onSelectCategory(null)}>
            All Bookmarks
          </Button>
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              size="sm"
              onClick={() => onSelectCategory(category === selectedCategory ? null : category)}
            >
              {category}
            </Button>
          ))}
        </div>
      </div>

      {searchQuery && (
        <div className="flex items-center justify-between border-t border-border pt-4">
          <span className="text-sm text-muted-foreground">
            Active search: <span className="font-medium text-foreground">{searchQuery}</span>
          </span>
          <Button variant="ghost" size="sm" onClick={() => onSearchChange("")}>
            <X className="h-4 w-4" />
            Clear
          </Button>
        </div>
      )}
    </div>
  )
}
