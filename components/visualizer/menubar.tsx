"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, 
  DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { ChevronLeftIcon, ChevronRightIcon, ChevronDownIcon, GripVerticalIcon, 
  PlusIcon, XIcon, SettingsIcon, DownloadIcon, UploadIcon,
  CirclePlusIcon, Undo2Icon, Redo2Icon } from "lucide-react"
import { ReactSortable } from "react-sortablejs"
import { cn } from "@/lib/utils"
import type { Splan } from "@/types/geometry"
import { SettingsDialog } from "@/components/visualizer/settings-dialog"

const ICON_PROPS = { size: 18, strokeWidth: 2 }

type MenubarProps = {
    splans: Splan[]
    selectedSplanId: string
    onSplanSelect: (id: string) => void
    onSplanReorder: (splans: Splan[]) => void
    onSplanDelete: (id: string) => void
    onSplanCreate: () => Splan | null
}

function MenubarSeparator(props: React.ComponentProps<typeof Separator>) {
  return (
    <Separator orientation="vertical" className="flex h-10 w-px mx-2" {...props} />
  )
}

export function Menubar(
    { splans, selectedSplanId, onSplanSelect, onSplanReorder, onSplanDelete, onSplanCreate }: MenubarProps
) {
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

    type MenubarButtonProps = React.ComponentProps<typeof Button>
    function MenubarButton({ className, ...props }: MenubarButtonProps) {
        return (
            <Button
                className={cn("flex size-9 items-center justify-center rounded-lg bg-card border border-border text-foreground hover:bg-card/80 hover:border-primary", className)}
                {...props}
            />
        )
    }

    function MenubarDropdownTrigger({ text, className, ...props }: MenubarButtonProps & { text: string }) {
        return (
            <Button
                className={cn("flex h-9 items-center justify-center rounded-lg text-foreground", className)}
                variant="ghost"
                {...props}
            >
                {text}<ChevronDownIcon className="ml-1 h-3.5 w-3.5" />
            </Button>
        )
    }

    return (
        <div className="relative flex min-w-0 items-center gap-2 border-b px-2 py-3" ref={wrapRef}>
            <div className="flex shrink-0 items-center gap-2">
                <img src="/logo.svg" alt="PySplanner Logo" width={40} height={40} onClick={() => window.location.assign("/")} className="cursor-pointer rounded-md mr-2" />
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <MenubarDropdownTrigger text="File" />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="min-w-36">
                <DropdownMenuItem>
                  <CirclePlusIcon />New Project
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <UploadIcon />Import
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <DownloadIcon />Export
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => setSettingsOpen(true)}>
                  <SettingsIcon />Options
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <MenubarDropdownTrigger text="Edit" />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="min-w-36">
                <DropdownMenuItem>
                  <Undo2Icon />Undo
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Redo2Icon />Redo
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <MenubarSeparator />

            <div className="relative min-w-0 flex-1">
                <div className={`pointer-events-none absolute bottom-0 left-0 top-0 z-10 w-14 bg-linear-to-r from-background to-transparent transition-opacity duration-200 ${showLeft ? "opacity-100" : "opacity-0"}`}></div>
                <MenubarButton onClick={() => trackRef.current?.scrollBy({ left: -160, behavior: "smooth" })} className={`absolute left-0.5 top-1/2 z-20 -translate-y-1/2 active:-translate-y-1/2 bg-transparent text-primary border-transparent hover:cursor-pointer ${showLeft ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`}>
                    <ChevronLeftIcon />
                </MenubarButton>

                <div className="scrollbar-hide flex overflow-x-auto scroll-smooth px-1" ref={trackRef} style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
                    <ReactSortable tag="div" id="splans-list" list={splans} setList={onSplanReorder} animation={200} handle=".handle" className="flex flex-row items-center gap-2.5">
                        {splans.map((splan) => (
                            <div key={splan.id} onClick={() => onSplanSelect(splan.id)} className={`flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-medium whitespace-nowrap transition-colors ${selectedSplanId === splan.id ? "border-[#e8c547] text-[#e8c547]" : "border-[#333] bg-[#1c1c1c] text-[#eee]"}`}>
                                <GripVerticalIcon className="handle h-3.5 w-3.5 cursor-grab text-[#666] active:cursor-grabbing" />
                                <span>{splan.name}</span>
                                <XIcon onClick={(event) => { event.stopPropagation(); onSplanDelete(splan.id) }} className="h-3.5 w-3.5 cursor-pointer text-[#888] transition-colors hover:text-white" />
                            </div>
                        ))}
                    </ReactSortable>
                </div>

                <div className={`pointer-events-none absolute bottom-0 right-0 top-0 z-10 w-14 bg-linear-to-l from-background to-transparent transition-opacity duration-200 ${showRight ? "opacity-100" : "opacity-0"}`}></div>
                <MenubarButton onClick={() => trackRef.current?.scrollBy({ left: 160, behavior: "smooth" })} className={`absolute right-0.5 top-1/2 z-20 -translate-y-1/2 active:-translate-y-1/2 border-transparent bg-transparent text-primary hover:cursor-pointer ${showRight ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`}>
                    <ChevronRightIcon />
                </MenubarButton>
            </div>
            <MenubarButton onClick={createSplan} className="bg-primary hover:bg-primary/80"><PlusIcon {...ICON_PROPS} /></MenubarButton>
            
            <MenubarSeparator />

            <SettingsDialog
                open={settingsOpen}
                onOpenChange={setSettingsOpen}
                trigger={
                    <Button
                        aria-label="Settings"
                        className="flex size-9 items-center justify-center rounded-lg border border-border bg-card text-foreground hover:border-primary hover:bg-card/80"
                    >
                        <SettingsIcon {...ICON_PROPS} />
                    </Button>
                }
            />
        </div>
    )
}