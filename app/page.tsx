"use client"

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"
import { useState, useRef } from "react"
import { useSplans } from "@/hooks/use-splans"
import { useSimulation } from "@/hooks/use-simulation"
import { FieldView } from "@/components/visualizer/field-view"
import { Sidebar, SidebarMode } from "@/components/visualizer/sidebar"
import { Menubar } from "@/components/visualizer/menubar"
import SimulatorController from "@/components/visualizer/simulator-controller"
import { GroupImperativeHandle } from "react-resizable-panels"

export default function Visualizer() {
  const {
    splans,
    setSplans,
    selectedSplan,
    selectedSplanId,
    setSelectedSplanId,
    setPathPoints,
    setActionPoints,
    setConstants,
    addSplan,
    deleteSplan,
  } = useSplans()
  const {
    simulationActive,
    isPlaying,
    playbackSpeed,
    playbackPosition,
    setSimulationActive,
    setIsPlaying,
    setPlaybackSpeed,
    setPlaybackPosition,
    handlePlaybackSpeedChange,
    addToPlaybackPosition
  } = useSimulation();
  const [sidebarMode, setSidebarMode] = useState<SidebarMode>(SidebarMode.Splan)
  const [selectedPointId, setSelectedPointId] = useState("-1")
  const [selectedActionId, setSelectedActionId] = useState("-1")
  const [hoveredPointId, setHoveredPointId] = useState("-1")
  const [hoveredActionId, setHoveredActionId] = useState("-1")
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const panelGroupRef = useRef<GroupImperativeHandle | null>(null)
  const sidebarLayoutRef = useRef<ReturnType<GroupImperativeHandle["getLayout"]> | null>(null)

  const toggleSidebar = () => {
    const panelGroup = panelGroupRef.current
    if (!panelGroup) return

    const layout = panelGroup.getLayout()
    const sidebarSize = layout.sidebar ?? 0

    if (sidebarSize > 0) {
      sidebarLayoutRef.current = { ...layout }
      panelGroup.setLayout({ ...layout, sidebar: 0 })
      setSidebarOpen(false)
      setSidebarMode("" as SidebarMode)
    } else if (sidebarLayoutRef.current !== null) {
      panelGroup.setLayout(sidebarLayoutRef.current)
      setSidebarOpen(true)
    }
  }
  
  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      <Menubar
        splans={splans}
        selectedSplanId={selectedSplanId}
        simulationActive={simulationActive}
        sidebarMode={sidebarMode}
        sidebarOpen={sidebarOpen}
        onSplanSelect={setSelectedSplanId}
        onSplanReorder={setSplans}
        onSplanDelete={deleteSplan}
        onSplanCreate={addSplan}
        setSimulationActive={setSimulationActive}
        setSidebarMode={setSidebarMode}
        toggleSidebar={toggleSidebar}
      />
      <ResizablePanelGroup
        orientation="horizontal"
        groupRef={panelGroupRef}
        onLayoutChange={(layout) => {
          const sidebarSize = layout.sidebar ?? 0
          if (sidebarSize > 0) sidebarLayoutRef.current = { ...layout }
          setSidebarOpen((open) => open !== (sidebarSize > 0) ? sidebarSize > 0 : open)
        }}
      >
        <ResizablePanel id="sidebar" defaultSize="400px" minSize="300px" maxSize="600px" collapsible>
          <Sidebar
            sidebarMode={sidebarMode}
            selectedSplan={selectedSplan}
            selectedPathPointId={selectedPointId}
            selectedActionPointId={selectedActionId}
            setSidebarMode={setSidebarMode}
            setPathPoints={setPathPoints}
            setActionPoints={setActionPoints}
            setConstants={setConstants}
            onSelectPoint={setSelectedPointId}
            onSelectAction={setSelectedActionId}
            onHoverPoint={setHoveredPointId}
            onHoverAction={setHoveredActionId}
            toggleSidebar={toggleSidebar}
          />
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel className="flex flex-col overflow-hidden">
          <FieldView
            pathPoints={selectedSplan?.pathPoints || []}
            actionPoints={selectedSplan?.actionPoints || []}
            selectedPointId={selectedPointId}
            selectedActionId={selectedActionId}
            hoveredPointId={hoveredPointId}
            hoveredActionId={hoveredActionId}
            setPathPoints={setPathPoints}
            setActionPoints={setActionPoints}
            onSelectPoint={setSelectedPointId}
            onSelectAction={setSelectedActionId}
            onHoverPoint={setHoveredPointId}
            onHoverAction={setHoveredActionId}
          />
          <SimulatorController
            simulationActive={simulationActive}
            isPlaying={isPlaying}
            playbackSpeed={playbackSpeed}
            playbackPosition={playbackPosition}
            setIsPlaying={setIsPlaying}
            setPlaybackPosition={setPlaybackPosition}
            handlePlaybackSpeedChange={handlePlaybackSpeedChange}
            addToPlaybackPosition={addToPlaybackPosition}
          />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
