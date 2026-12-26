"use client"

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"
import { useState } from "react"
import { useSplans } from "@/hooks/use-splans"
import { useSimulation } from "@/hooks/use-simulation"
import { FieldView } from "@/components/visualizer/field-view"
import { Sidebar, SidebarMode } from "@/components/visualizer/sidebar"
import { Menubar } from "@/components/visualizer/menubar"
import SimulatorController from "@/components/visualizer/simulator-controller"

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

    return (
        <div className="flex flex-col h-full w-full overflow-hidden">
            <Menubar
                splans={splans}
                selectedSplanId={selectedSplanId}
                simulationActive={simulationActive}
                sidebarMode={sidebarMode}
                onSplanSelect={setSelectedSplanId}
                onSplanReorder={setSplans}
                onSplanDelete={deleteSplan}
                onSplanCreate={addSplan}
                setSimulationActive={setSimulationActive}
                setSidebarMode={setSidebarMode}
            />
            <ResizablePanelGroup orientation="horizontal">
                <ResizablePanel defaultSize="400px" minSize="300px" maxSize="600px" collapsible>
                    <Sidebar
                        sidebarMode={sidebarMode}
                        selectedSplan={selectedSplan}
                        selectedPathPointId={selectedPointId}
                        selectedActionPointId={selectedActionId}
                        setPathPoints={setPathPoints}
                        setActionPoints={setActionPoints}
                        setConstants={setConstants}
                        onSelectPoint={setSelectedPointId}
                        onSelectAction={setSelectedActionId}
                        onHoverPoint={setHoveredPointId}
                        onHoverAction={setHoveredActionId}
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
