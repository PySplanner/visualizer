"use client"

import { useEffect, useRef, useState } from "react"
import { Circle, Group, Image as KonvaImage, Layer, Stage } from "react-konva"
import type Konva from "konva"
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { TooltipButton } from "@/components/ui/tooltip-button"
import { useField } from "@/hooks/use-field"
import { useSettings } from "@/hooks/use-settings"
import type { WayPoint, ActionPoint } from "@/types/geometry"
import { TrashIcon, TangentIcon, XIcon, MoveIcon, ArrowLeftIcon, ArrowRightIcon
} from "lucide-react"

const POINT_CLICK_DELAY_MS = 250

type FieldViewProps = {
    pathPoints: WayPoint[]
    actionPoints: ActionPoint[]
    selectedPointId: string
    selectedActionId: string
    hoveredPointId: string
    hoveredActionId: string
    setPathPoints: (points: WayPoint[]) => void
    setActionPoints: (points: ActionPoint[]) => void
    onSelectPoint: (id: string) => void
    onSelectAction: (id: string) => void
    onHoverPoint: (id: string) => void
    onHoverAction: (id: string) => void
}

export function FieldView({
    pathPoints,
    actionPoints,
    selectedPointId,
    selectedActionId,
    hoveredPointId,
    hoveredActionId,
    setPathPoints,
    setActionPoints,
    onSelectPoint,
    onSelectAction,
    onHoverPoint,
    onHoverAction
}: FieldViewProps) {
    const { settings, fieldImageSrc } = useSettings()
    const {
        zoom,
        pan,
        isDragging,
        fieldContainerRef,
        handleWheel,
        handleMouseDown,
        handleMouseMove,
        stopDragging,
        resetView,
    } = useField()
    const [fieldImage, setFieldImage] = useState<HTMLImageElement | null>(null)
    const [stageSize, setStageSize] = useState({ width: 0, height: 0 })
    const [popoverPointId, setPopoverPointId] = useState<string | null>(null)
    const groupRef = useRef<Konva.Group>(null)
    const pointClickTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

    const [pointColor, setpointColor] = useState('#ffffff');

    useEffect(() => {
      const styles = getComputedStyle(document.documentElement);
      const pointHex = styles.getPropertyValue('--secondary').trim();
      if (pointHex) setpointColor(pointHex);
    }, []);

    useEffect(() => {
        const image = new window.Image()
        image.onload = () => setFieldImage(image)
        image.onerror = (error) => console.error("Could not load the field image.", error)
        image.src = fieldImageSrc

        return () => {
            image.onload = null
            image.onerror = null
        }
    }, [fieldImageSrc])

    useEffect(() => {
        const container = fieldContainerRef.current
        if (!container) return

        const observer = new ResizeObserver(([entry]) => {
            setStageSize({
                width: entry.contentRect.width,
                height: entry.contentRect.height,
            })
        })
        observer.observe(container)
        return () => observer.disconnect()
    }, [fieldContainerRef])

    useEffect(() => {
        return () => {
            if (pointClickTimer.current) clearTimeout(pointClickTimer.current)
        }
    }, [])

    const imageScale = !fieldImage ? 0 : Math.min(
          stageSize.width / fieldImage.naturalWidth,
          stageSize.height / fieldImage.naturalHeight,
      )
    const imageWidth = fieldImage ? fieldImage.naturalWidth * imageScale : 0
    const imageHeight = fieldImage ? fieldImage.naturalHeight * imageScale : 0
    const imageX = (stageSize.width - imageWidth) / 2
    const imageY = (stageSize.height - imageHeight) / 2
    const scale = imageScale * zoom
    const groupX = imageX + pan.x + (1 - zoom) * imageWidth / 2
    const groupY = imageY + pan.y + (1 - zoom) * imageHeight / 2

    const addPointAtPointer = (event: Konva.KonvaEventObject<MouseEvent>) => {
        const stage = event.target.getStage()
        const pointer = stage?.getPointerPosition()
        const group = groupRef.current
        if (!pointer || !group || !fieldImage) return

        const point = group.getAbsoluteTransform().copy().invert().point(pointer)
        if (point.x < 0 || point.x > fieldImage.naturalWidth || point.y < 0 || point.y > fieldImage.naturalHeight) return

        setPathPoints([
            ...pathPoints,
            {
                id: `${crypto.randomUUID()}`,
                name: `Point ${pathPoints.length + 1}`,
                x: Number(((point.x / fieldImage.naturalWidth) * settings.fieldWidthCm).toFixed(2)),
                y: Number(((point.y / fieldImage.naturalHeight) * settings.fieldLengthCm).toFixed(2)),
                theta: 0,
                magnitude: 0,
            },
        ])
    }

    const deletePoint = (id: string) => {
        setPathPoints(pathPoints.filter((point) => point.id !== id))
    }

    const handlePointClick = (point: WayPoint, event: Konva.KonvaEventObject<MouseEvent>) => {
        event.cancelBubble = true
        onSelectPoint(point.id)
        setPopoverPointId(null)
        if (pointClickTimer.current) clearTimeout(pointClickTimer.current)
        pointClickTimer.current = setTimeout(
            () => setPopoverPointId(point.id),
            POINT_CLICK_DELAY_MS,
        )
    }

    const handlePointDoubleClick = (point: WayPoint, event: Konva.KonvaEventObject<MouseEvent>) => {
        event.cancelBubble = true
        if (pointClickTimer.current) clearTimeout(pointClickTimer.current)
        setPopoverPointId(null)
        deletePoint(point.id)
    }

    const popoverPoint = pathPoints.find((point) => point.id === popoverPointId)

    return (
        <div
            ref={fieldContainerRef}
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={stopDragging}
            onMouseLeave={stopDragging}
            className={`flex flex-1 items-center justify-center overflow-hidden relative select-none ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
        >
            {stageSize.width > 0 && stageSize.height > 0 && (
                <Stage width={stageSize.width} height={stageSize.height}>
                    <Layer>
                        {fieldImage && (
                            <Group
                                ref={groupRef}
                                x={groupX}
                                y={groupY}
                                scaleX={scale}
                                scaleY={scale}
                                onDblClick={addPointAtPointer}
                            >
                                <KonvaImage
                                    image={fieldImage}
                                    width={fieldImage.naturalWidth}
                                    height={fieldImage.naturalHeight}
                                />
                                {pathPoints.map((point) => (
                                    <Circle
                                        key={point.id}
                                        name="waypoint"
                                        x={(point.x / settings.fieldWidthCm) * fieldImage.naturalWidth}
                                        y={(point.y / settings.fieldLengthCm) * fieldImage.naturalHeight}
                                        radius={6 / scale}
                                        fill={pointColor}
                                        onMouseEnter={() => onHoverPoint(point.id)}
                                        onMouseLeave={() => onHoverPoint("-1")}
                                        onClick={(event) => handlePointClick(point, event)}
                                        onDblClick={(event) => handlePointDoubleClick(point, event)}
                                    />
                                ))}
                            </Group>
                        )}
                    </Layer>
                </Stage>
            )}
            <Popover
                open={popoverPoint !== undefined}
                onOpenChange={(open) => {
                    if (!open) setPopoverPointId(null)
                }}
            >
                {popoverPoint && fieldImage && (
                    <div>
                        <PopoverAnchor
                            style={{
                                position: "absolute",
                                left: groupX + (popoverPoint.x / settings.fieldWidthCm) * imageWidth * zoom,
                                top: groupY + (popoverPoint.y / settings.fieldLengthCm) * imageHeight * zoom
                            }}
                        />
                        <PopoverContent
                            side="top"
                            updatePositionStrategy="always"
                            onPointerDownOutside={(event) => {
                                const fieldContainer = fieldContainerRef.current
                                if (fieldContainer && event.detail.originalEvent
                                        .composedPath().includes(fieldContainer)
                                ) {
                                    event.preventDefault()
                                }
                            }}
                            className="w-auto min-w-64 p-2 gap-2"
                        >
                            <div className="flex flex-row items-center">
                              <p className="text-sm">{popoverPoint.name}</p>
                              <TooltipButton
                                tooltip="Close point details"
                                variant="ghost"
                                size="xs"
                                className="ml-auto"
                                onClick={() => setPopoverPointId(null)}
                              >
                                <XIcon />
                              </TooltipButton>
                            </div>
                            <div className="flex flex-row gap-2">
                              <TooltipButton
                                tooltip="Insert point before"
                                variant="outline"
                                size="sm"
                                className="flex-1"
                              >
                                <ArrowLeftIcon />+
                              </TooltipButton>
                              <TooltipButton
                                tooltip="Move point"
                                variant="outline"
                                size="sm"
                                className="flex-1"
                              >
                                <MoveIcon />
                              </TooltipButton>
                              <TooltipButton
                                tooltip="Edit tangent"
                                variant="outline"
                                size="sm" 
                                className="flex-1"
                              >
                                <TangentIcon />
                              </TooltipButton>
                              <TooltipButton
                                tooltip="Delete point"
                                variant="destructive"
                                size="sm" 
                                className="flex-1 border-border"
                                onClick={() => deletePoint(popoverPoint.id)}
                              >
                                <TrashIcon />
                              </TooltipButton>
                              <TooltipButton
                                tooltip="Insert point after"
                                variant="outline"
                                size="sm"
                                className="flex-1"
                              >
                                +<ArrowRightIcon />
                              </TooltipButton>
                            </div>
                        </PopoverContent>
                    </div>
                )}
            </Popover>
            {(zoom !== 1 || pan.x !== 0 || pan.y !== 0) && (
                <Button
                    onMouseDown={(event) => event.stopPropagation()}
                    onClick={resetView}
                    variant={"outline"}
                    className="absolute bottom-4 right-4 z-10"
                >
                    Reset View ({Math.round(zoom * 100)}%)
                </Button>
            )}
        </div>
    )
}
