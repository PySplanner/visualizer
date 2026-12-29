"use client"

import { SplanSidebar } from "@/components/visualizer/sidebar-modes/splan-sidebar"
import { CodeSidebar } from "@/components/visualizer/sidebar-modes/code-sidebar"
import { RobotSidebar } from "@/components/visualizer/sidebar-modes/robot-sidebar"
import type { ActionPoint, WayPoint, Splan, SplanConstant } from "../../types/geometry"
import { Separator } from "@/components/ui/separator"
import { TooltipButton } from "@/components/ui/tooltip-button"
import { XIcon } from "lucide-react"

type SidebarProps = {
  sidebarMode: SidebarMode
  selectedSplan?: Splan
  selectedPathPointId: string
  selectedActionPointId: string
  setSidebarMode: (mode: SidebarMode) => void
  setPathPoints: (points: WayPoint[]) => void
  setActionPoints: (points: ActionPoint[]) => void
  setConstants: (constants: SplanConstant[]) => void
  onSelectPoint: (id: string) => void
  onSelectAction: (id: string) => void
  onHoverPoint: (id: string) => void
  onHoverAction: (id: string) => void
  toggleSidebar: () => void
}

export enum SidebarMode {
  Splan = "Splan",
  Code = "Code",
  Robot = "Robot"
}

export function Sidebar({
  sidebarMode,
  selectedSplan,
  selectedPathPointId,
  selectedActionPointId,
  setSidebarMode,
  setPathPoints,
  setActionPoints,
  setConstants,
  onSelectPoint,
  onSelectAction,
  onHoverPoint,
  onHoverAction,
  toggleSidebar
}: SidebarProps) {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="flex shrink-0 flex-row">
        <p className="m-2 text-sm">{sidebarMode}</p>
        <TooltipButton tooltip="Close sidebar" variant="ghost" className="ml-auto rounded-none" onClick={toggleSidebar}>
          <XIcon />
        </TooltipButton>
      </div>
      <Separator />
      {sidebarMode === SidebarMode.Splan &&
        <SplanSidebar
          selectedSplan={selectedSplan}
          selectedPathPointId={selectedPathPointId}
          selectedActionPointId={selectedActionPointId}
          setPathPoints={setPathPoints}
          setActionPoints={setActionPoints}
          setConstants={setConstants}
          onSelectPoint={onSelectPoint}
          onSelectAction={onSelectAction}
          onHoverPoint={onHoverPoint}
          onHoverAction={onHoverAction}
        />
      }
      {sidebarMode === SidebarMode.Code &&
        <CodeSidebar
          setSidebarMode={setSidebarMode}
        />
      }
      {sidebarMode === SidebarMode.Robot &&
        <RobotSidebar />
      }
    </div>
  )
}