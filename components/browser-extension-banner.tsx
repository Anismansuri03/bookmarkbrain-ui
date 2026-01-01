"use client"

import { X, Download } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"

export function BrowserExtensionBanner() {
  const [isVisible, setIsVisible] = useState(true)

  if (!isVisible) return null

  return (
    <div className="frosted-glass-lg mx-auto my-6 rounded-2xl p-6 flex items-center justify-between border-white/12">
      <div className="flex items-center gap-4">
        <div className="h-12 w-12 rounded-lg frosted-glass-sm flex items-center justify-center flex-shrink-0">
          <Download className="h-6 w-6 text-foreground" />
        </div>
        <div>
          <p className="font-semibold text-foreground text-sm">Save bookmarks directly from your browser</p>
          <p className="text-xs text-muted-foreground mt-1">Install our extension to add pages with one click</p>
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <Button
          size="sm"
          className="bg-foreground text-background hover:bg-foreground/90 font-semibold px-6"
          onClick={() => alert("Browser extension coming soon!")}
        >
          Install Extension
        </Button>
        <Button variant="ghost" size="icon" onClick={() => setIsVisible(false)} className="h-9 w-9 rounded-lg">
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
