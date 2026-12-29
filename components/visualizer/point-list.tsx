"use client"

import { ArrowRightIcon, GripVerticalIcon } from "lucide-react"
import { ReactSortable } from "react-sortablejs"
import { TooltipButton } from "@/components/ui/tooltip-button"
import type { ActionPoint, WayPoint } from "../../types/geometry"
import { fromCm, type DistUnit } from "@/types/units"

type PointListProps<T extends WayPoint | ActionPoint> = {
    id: string
    items: T[]
    kind: "path" | "action"
    selectedId: string
    hoveredId: string
    unit: DistUnit
    setItems: (items: T[]) => void
    onSelect: (id: string) => void
    onHover: (id: string) => void
}

export function PointList<T extends WayPoint | ActionPoint>({
    id, items, kind, selectedId, hoveredId, unit, setItems, onSelect, onHover
}: PointListProps<T>) {
    return (
        <ReactSortable tag="ul" id={id} list={items} setList={setItems} animation={200} handle=".handle">
            {items.map((point) => (
                <li key={point.id} className="flex flex-row items-center mb-2 last:mb-0">
                    <GripVerticalIcon className="handle mr-2 text-muted-foreground cursor-grab active:cursor-grabbing" />
                    <TooltipButton
                        tooltip={`Select ${point.name}`}
                        variant="outline"
                        size="lg"
                        className={`flex flex-1 justify-start ${hoveredId === point.id ? "text-primary bg-card/80" : ""}`}
                        onClick={() => onSelect(point.id)}
                        onMouseEnter={() => onHover(point.id)}
                        onMouseLeave={() => onHover("-1")}
                    >
                        <span>{point.name}</span>
                        {kind === "path" ? (
                            <span className="ml-1 text-muted-foreground">
                                ({fromCm((point as WayPoint).x, unit).toFixed(2)}, {fromCm((point as WayPoint).y, unit).toFixed(2)}, {(point as WayPoint).theta}) {unit}
                            </span>
                        ) : (
                            <span className="ml-1 text-muted-foreground">{(point as ActionPoint).t}</span>
                        )}
                        <ArrowRightIcon className="ml-auto" />
                    </TooltipButton>
                </li>
            ))}
        </ReactSortable>
    )
}
