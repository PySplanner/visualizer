"use client"

import { useEffect, useRef, useState } from "react"
import { Circle, Group, Image as KonvaImage, Layer, Stage } from "react-konva"
import type Konva from "konva"
import { useField } from "@/hooks/use-field"
import { useSettings } from "@/hooks/use-settings"
import type { WayPoint, ActionPoint } from "@/types/geometry"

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
    const groupRef = useRef<Konva.Group>(null)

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

    const imageScale = fieldImage
        ? Math.min(
              stageSize.width / fieldImage.naturalWidth,
              stageSize.height / fieldImage.naturalHeight,
          )
        : 0
    const imageWidth = fieldImage ? fieldImage.naturalWidth * imageScale : 0
    const imageHeight = fieldImage ? fieldImage.naturalHeight * imageScale : 0
    const imageX = (stageSize.width - imageWidth) / 2
    const imageY = (stageSize.height - imageHeight) / 2
    const scale = imageScale * zoom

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
                id: `${Date.now()}`,
                name: `Point ${pathPoints.length + 1}`,
                x: Number(((point.x / fieldImage.naturalWidth) * settings.fieldWidthCm).toFixed(2)),
                y: Number(((point.y / fieldImage.naturalHeight) * settings.fieldLengthCm).toFixed(2)),
                theta: 0,
                magnitude: 0,
            },
        ])
    }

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
                                x={imageX + pan.x + (1 - zoom) * imageWidth / 2}
                                y={imageY + pan.y + (1 - zoom) * imageHeight / 2}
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
                                        onClick={(event) => {
                                            event.cancelBubble = true
                                            onSelectPoint(point.id)
                                        }}
                                        onDblClick={(event) => {
                                            event.cancelBubble = true
                                        }}
                                    />
                                ))}
                            </Group>
                        )}
                    </Layer>
                </Stage>
            )}
            {(zoom !== 1 || pan.x !== 0 || pan.y !== 0) && (
                <button
                    onMouseDown={(event) => event.stopPropagation()}
                    onClick={resetView}
                    className="absolute bottom-4 right-4 z-10 bg-background/80 hover:bg-background text-xs px-2.5 py-1.5 rounded border shadow transition-colors cursor-pointer"
                >
                    Reset View ({Math.round(zoom * 100)}%)
                </button>
            )}
        </div>
    )
}
