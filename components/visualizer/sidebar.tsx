"use client"

import { SplanSidebar } from "@/components/visualizer/sidebar-modes/splan-sidebar"
import { CodeSidebar } from "@/components/visualizer/sidebar-modes/code-sidebar"
import { RobotSidebar } from "@/components/visualizer/sidebar-modes/robot-sidebar"
import type { ActionPoint, WayPoint, Splan, SplanConstant } from "../../types/geometry"

type SidebarProps = {
  sidebarMode: SidebarMode
  selectedSplan?: Splan
  selectedPathPointId: string
  selectedActionPointId: string
  setPathPoints: (points: WayPoint[]) => void
  setActionPoints: (points: ActionPoint[]) => void
  setConstants: (constants: SplanConstant[]) => void
  onSelectPoint: (id: string) => void
  onSelectAction: (id: string) => void
  onHoverPoint: (id: string) => void
  onHoverAction: (id: string) => void
}

export enum SidebarMode {
  Splan = "splan",
  Code = "code",
  Robot = "robot"
}

export function Sidebar({
  sidebarMode,
  selectedSplan,
  selectedPathPointId,
  selectedActionPointId,
  setPathPoints,
  setActionPoints,
  setConstants,
  onSelectPoint,
  onSelectAction,
  onHoverPoint,
  onHoverAction,
}: SidebarProps) {
  return (
    sidebarMode === SidebarMode.Splan ? (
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
    ) : sidebarMode === SidebarMode.Code ? (
      <CodeSidebar />
    ) : (
      <RobotSidebar />
    )
  )
}