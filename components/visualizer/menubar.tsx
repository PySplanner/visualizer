"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { TooltipButton } from "@/components/ui/tooltip-button"
import { Separator } from "@/components/ui/separator"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import {
  ChevronLeftIcon, ChevronRightIcon, ChevronDownIcon, GripVerticalIcon, BotIcon,
  PlusIcon, XIcon, SettingsIcon, DownloadIcon, UploadIcon, BoxesLinkedIcon,
  CirclePlusIcon, Undo2Icon, Redo2Icon, FolderIcon, SplinePointerIcon, CodeIcon
} from "lucide-react"
import { ReactSortable } from "react-sortablejs"
import { cn } from "@/lib/utils"
import type { Splan } from "@/types/geometry"
import { SettingsDialog } from "@/components/visualizer/settings-dialog"
import { SidebarMode } from "@/components/visualizer/sidebar"

export function MenubarSeparator(props: React.ComponentProps<typeof Separator>) {
  return (
    <Separator orientation="vertical" className="flex h-10 w-px mx-2" {...props} />
  )
}

type MenubarButtonProps = React.ComponentProps<typeof TooltipButton>
export function MenubarButton({ className, ...props }: MenubarButtonProps) {
  return (
    <TooltipButton
      className={cn(
        "flex size-9 items-center justify-center rounded-lg hover:border-primary",
        props.variant === "default" ? "text-black" : "", className
      )}
      {...props}
    />
  )
}

type MenubarToggleItemProps = React.ComponentProps<typeof ToggleGroupItem> & {
  tooltip: string
}
function MenubarToggleItem({ tooltip, className, ...props }: MenubarToggleItemProps) {
  return (
    <Tooltip delayDuration={250}>
      <TooltipTrigger asChild>
        <ToggleGroupItem
          className={cn("bg-card aria-checked:bg-primary aria-checked:text-black transition-all", className)}
          {...props}
        />
      </TooltipTrigger>
      <TooltipContent className="bg-card border text-white">{tooltip}</TooltipContent>
    </Tooltip>
  )
}

type MenubarProps = {
  splans: Splan[]
  selectedSplanId: string
  simulationActive: boolean
  sidebarMode: SidebarMode
  sidebarOpen: boolean
  onSplanSelect: (id: string) => void
  onSplanReorder: (splans: Splan[]) => void
  onSplanDelete: (id: string) => void
  onSplanCreate: () => Splan | null
  setSimulationActive: (active: boolean) => void
  setSidebarMode: (mode: SidebarMode) => void
  toggleSidebar: () => void
}

export function Menubar({ splans, selectedSplanId, simulationActive, sidebarMode, sidebarOpen,
  onSplanSelect, onSplanReorder, onSplanDelete, onSplanCreate, 
  setSimulationActive, setSidebarMode, toggleSidebar
}: MenubarProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const [showLeft, setShowLeft] = useState(false)
  const [showRight, setShowRight] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const updateArrows = useCallback(() => {
    if (!trackRef.current) return
    const { scrollLeft, scrollWidth, clientWidth } = trackRef.current
    const maxScroll = scrollWidth - clientWidth
    const needsScroll = maxScroll > 2
    setShowLeft(needsScroll && scrollLeft > 2)
    setShowRight(needsScroll && scrollLeft < maxScroll - 2)
  }, [])

  useEffect(() => {
    const wrap = wrapRef.current
    const track = trackRef.current
    if (!wrap || !track) return

    const handleWheel = (event: WheelEvent) => {
      if (track.scrollWidth <= track.clientWidth) return
      event.preventDefault()
      track.scrollLeft += event.deltaY !== 0 ? event.deltaY : event.deltaX
      updateArrows()
    }

    wrap.addEventListener("wheel", handleWheel, { passive: false })
    track.addEventListener("scroll", updateArrows)
    window.addEventListener("resize", updateArrows)
    const timeoutId = window.setTimeout(updateArrows, 50)

    return () => {
      window.clearTimeout(timeoutId)
      wrap.removeEventListener("wheel", handleWheel)
      track.removeEventListener("scroll", updateArrows)
      window.removeEventListener("resize", updateArrows)
    }
  }, [splans.length, updateArrows])

  const createSplan = () => {
    const newSplan = onSplanCreate()
    if (!newSplan) return
    window.setTimeout(() => {
      if (!trackRef.current) return
      trackRef.current.scrollLeft = trackRef.current.scrollWidth
      updateArrows()
    }, 10)
  }

  const handleSidebarModeChange = (value: string) => {
    console.log(sidebarOpen)
    setSidebarMode(value as SidebarMode)
    if (value == "") {
      toggleSidebar()
      return
    }
    if (!sidebarOpen) {
      toggleSidebar()
    }
  }

  return (
    <div className="relative flex min-w-0 items-center gap-2 border-b px-2 py-3" ref={wrapRef}>
      <div className="flex shrink-0 items-center gap-2">
        <img src="/logo.svg" alt="PySplanner Logo" width={40} height={40} onClick={() => window.location.assign("/")} className="cursor-pointer rounded-md mr-2" />
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <TooltipButton
            tooltip="Project actions"
            className="flex h-9 items-center justify-center rounded-lg text-foreground"
            variant="ghost"
          >
            <FolderIcon /><ChevronDownIcon className="ml-1 h-3.5 w-3.5" />
          </TooltipButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="min-w-36">
          <DropdownMenuItem className="text-xs">
            <CirclePlusIcon />New Project
          </DropdownMenuItem>
          <DropdownMenuItem className="text-xs">
            <UploadIcon />Import
          </DropdownMenuItem>
          <DropdownMenuItem className="text-xs">
            <DownloadIcon />Export
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-xs" onSelect={() => setSettingsOpen(true)}>
            <SettingsIcon />Options
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <MenubarButton tooltip="Undo" variant="outline">
        <Undo2Icon />
      </MenubarButton>
      <MenubarButton tooltip="Redo" variant="outline">
        <Redo2Icon />
      </MenubarButton>
      <MenubarButton tooltip={simulationActive ? "Exit simulation mode" : "Enter simulation mode"} onClick={() => setSimulationActive(!simulationActive)} variant={simulationActive ? "default" : "outline"}>
        <BoxesLinkedIcon />
      </MenubarButton>

      <MenubarSeparator />
      
      <ToggleGroup type="single" variant="outline" spacing={2} value={sidebarMode} onValueChange={(value) => handleSidebarModeChange(value)}>
        <MenubarToggleItem tooltip={"Splan mode"} value={SidebarMode.Splan}><SplinePointerIcon /></MenubarToggleItem>
        <MenubarToggleItem tooltip={"Code mode"} value={SidebarMode.Code}><CodeIcon /></MenubarToggleItem>
        <MenubarToggleItem tooltip={"Robot mode"} value={SidebarMode.Robot}><BotIcon /></MenubarToggleItem>
      </ToggleGroup>

      <MenubarSeparator />

      <div className="relative min-w-0 flex-1">
        <div className={`pointer-events-none absolute bottom-0 left-0 top-0 z-10 w-14 bg-linear-to-r from-background to-transparent transition-opacity duration-200 ${showLeft ? "opacity-100" : "opacity-0"}`}></div>
        <MenubarButton tooltip="Scroll plans left" onClick={() => trackRef.current?.scrollBy({ left: -160, behavior: "smooth" })} className={`absolute left-0.5 top-1/2 z-20 -translate-y-1/2 active:-translate-y-1/2 bg-transparent text-primary border-transparent hover:cursor-pointer ${showLeft ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`}>
          <ChevronLeftIcon />
        </MenubarButton>

        <div className="scrollbar-hide flex overflow-x-auto scroll-smooth px-1" ref={trackRef} style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
          <ReactSortable tag="div" id="splans-list" list={splans} setList={onSplanReorder} animation={200} handle=".handle" className="flex flex-row items-center gap-2.5">
            {splans.map((splan) => (
              <div key={splan.id} onClick={() => onSplanSelect(splan.id)} className={`flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-medium whitespace-nowrap transition-colors ${selectedSplanId === splan.id ? "border-primary" : ""}`}>
                <GripVerticalIcon className="handle h-3.5 w-3.5 cursor-grab text-[#666] active:cursor-grabbing" />
                <span>{splan.name}</span>
                <XIcon onClick={(event) => { event.stopPropagation(); onSplanDelete(splan.id) }} className="h-3.5 w-3.5 cursor-pointer text-[#888] transition-colors hover:text-white" />
              </div>
            ))}
          </ReactSortable>
        </div>

        <div className={`pointer-events-none absolute bottom-0 right-0 top-0 z-10 w-14 bg-linear-to-l from-background to-transparent transition-opacity duration-200 ${showRight ? "opacity-100" : "opacity-0"}`}></div>
        <MenubarButton tooltip="Scroll plans right" onClick={() => trackRef.current?.scrollBy({ left: 160, behavior: "smooth" })} className={`absolute right-0.5 top-1/2 z-20 -translate-y-1/2 active:-translate-y-1/2 border-transparent bg-transparent text-primary hover:cursor-pointer ${showRight ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`}>
          <ChevronRightIcon />
        </MenubarButton>
      </div>
      <MenubarButton tooltip="Create splan" variant="default" onClick={createSplan}><PlusIcon /></MenubarButton>

      <MenubarSeparator />

      <SettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        trigger={
          <MenubarButton tooltip="Settings" variant="outline">
            <SettingsIcon />
          </MenubarButton>
        }
      />
    </div>
  )
}