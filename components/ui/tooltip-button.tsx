"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

type TooltipButtonProps = React.ComponentProps<typeof Button> & {
  tooltip: string
}

function TooltipButton({
  tooltip,
  children,
  ...buttonProps
}: TooltipButtonProps) {
  return (
    <Tooltip delayDuration={250}>
      <TooltipTrigger asChild>
        <Button aria-label={buttonProps["aria-label"] ?? tooltip} {...buttonProps}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent className="bg-card border text-white">{tooltip}</TooltipContent>
    </Tooltip>
  )
}

export { TooltipButton }
