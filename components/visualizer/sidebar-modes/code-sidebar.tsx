"use client"

import { useHighlightedCode } from "@/hooks/use-highlighted-code"
import { SidebarMode } from "@/components/visualizer/sidebar"
import { TooltipButton } from "@/components/ui/tooltip-button"
import { CodeBlock, CodeBlockContent, CodeBlockLine } from "@/components/ui/code-block"
import { CopyIcon, DownloadIcon, SendIcon } from "lucide-react"

const EXAMPLE_CODE = `# Some random test code for now
import sys
from pathlib import Path

def count_lines(filepath: Path) -> int:
    """Reads a text file and returns the number of lines."""
    if not filepath.exists():
        raise FileNotFoundError(f"Could not find file: {filepath}")
    
    with filepath.open("r", encoding="utf-8") as file:
        return sum(1 for _ in file)

def main() -> None:
    # Check if a filename was passed via the command line
    if len(sys.argv) < 2:
        print("Usage: python script.py <filename>")
        sys.exit(1)

    target_file = Path(sys.argv[1])

    try:
        total = count_lines(target_file)
        print(f"'{target_file.name}' has {total} lines.")
    except FileNotFoundError as e:
        print(e)

if __name__ == "__main__":
    main()
`

type CodeSiebarProps = {
  setSidebarMode: (mode: SidebarMode) => void
}

export function CodeSidebar({ setSidebarMode }: CodeSiebarProps) {
   const lines = useHighlightedCode(EXAMPLE_CODE, "python")

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 p-4">
      <div className="flex shrink-0 flex-row gap-4">
        <TooltipButton
          tooltip="Copy code"
          variant="outline"
          className="flex-1"
        >
          <CopyIcon />
        </TooltipButton>
        <TooltipButton
          tooltip="Download code"
          variant="outline"
          className="flex-1"
        >
          <DownloadIcon />
        </TooltipButton>
        <TooltipButton
          tooltip="Send code to robot"
          className="flex-1" 
          onClick={() => (setSidebarMode(SidebarMode.Robot))}
        >
          <SendIcon />
        </TooltipButton>
      </div>
      <CodeBlock className="min-h-0 flex-1 rounded-md">
        <CodeBlockContent lineNumbers className="min-h-0 flex-1 p-2 scroll-fade-none">
          {lines.map((line, index) => (
            <CodeBlockLine key={index}>{line}</CodeBlockLine>
          ))}
        </CodeBlockContent>
      </CodeBlock>
    </div>
  )
}