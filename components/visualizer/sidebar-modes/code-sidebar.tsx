"use client"

import { SidebarMode } from "@/components/visualizer/sidebar"
import { Button } from "@/components/ui/button"
import { CopyIcon, DownloadIcon, SendIcon } from "lucide-react"

type CodeSiebarProps = {
  setSidebarMode: (mode: SidebarMode) => void
}

export function CodeSidebar({ setSidebarMode }: CodeSiebarProps) {
  return (
    <div className="flex flex-col p-4">
      <div className="flex flex-row gap-4">
        <Button 
          variant="outline"
          className="flex-1"
        >
          <CopyIcon />
        </Button>
        <Button 
          variant="outline"
          className="flex-1"
        >
          <DownloadIcon />
        </Button>
        <Button 
          className="flex-1" 
          onClick={() => (setSidebarMode(SidebarMode.Robot))}
        >
          <SendIcon />
        </Button>
      </div>
      {/* Code goes here with https://ui.shadcn.com/docs/components/base/code-block */}
    </div>
  )
}