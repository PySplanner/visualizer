import { useState } from "react"
import { toast } from "sonner"
import type { ActionPoint, WayPoint, Splan, SplanConstant } from "@/types/geometry"

const MAX_SPLANS = 20

function createSplan(index: number, id: string): Splan {
    return {
        id,
        name: `Splan ${index + 1}`,
        pathPoints: [],
        actionPoints: [],
        constants: [
          {
            name: "Max Speed", value: 40, min: 15, max: 100, step: 1, default: 40, unit: "cm/s"
          },
          {
            name: "Min Speed", value: 10, min: 5, max: 50, step: 1, default: 15, unit: "cm/s"
          },
          {
            name: "Base speed (β)", value: 0.8, min: 0.1, max: 2, step: 0.1, default: 0.8
          },
          {
            name: "Max acceleration", value: 100, min: 10, max: 500, step: 10, default: 100, unit: "cm/s²"
          },
          {
            name: "Min lookahead", value: 8, min: 1, max: 50, step: 1, default: 8, unit: "cm"
          },
          {
            name: "Max lookahead", value: 25, min: 10, max: 100, step: 1, default: 25, unit: "cm"
          },
          {
            name: "Gentle radius", value: 60, min: 10, max: 200, step: 1, default: 60, unit: "cm"
          },
          {
            name: "Tight radius", value: 10, min: 5, max: 100, step: 1, default: 10, unit: "cm"
          },
          {
            name: "Newton iterations", value: 3, min: 1, max: 20, step: 1, default: 3
          },
          {
            name: "Odometry rate", value: 100, min: 10, max: 1000, step: 10, default: 100, unit: "Hz"
          },
        ],
    }
}

export function useSplans() {
    const [splans, setSplans] = useState<Splan[]>([
        createSplan(0, "0")
    ])
    const [selectedSplanId, setSelectedSplanId] = useState(splans[0].id)

    const selectedSplan = splans.find((splan) => splan.id === selectedSplanId)

    const updateSelectedSplan = (update: (splan: Splan) => Splan) => {
        setSplans((currentSplans) => currentSplans.map((splan) => (
            splan.id === selectedSplanId ? update(splan) : splan
        )))
    }

    const setPathPoints = (pathPoints: WayPoint[]) => {
        if (selectedSplanId === "-1") return
        updateSelectedSplan((splan) => ({ ...splan, pathPoints }))
    }

    const setActionPoints = (actionPoints: ActionPoint[]) => {
        if (selectedSplanId === "-1") return
        updateSelectedSplan((splan) => ({ ...splan, actionPoints }))
    }

    const setConstants = (constants: SplanConstant[]) => {
        if (selectedSplanId === "-1") return
        updateSelectedSplan((splan) => ({ ...splan, constants }))
    }

    const deleteSplan = (splanId: string) => {
        if (splans.length <= 1) {
            toast.error("Cannot delete the last splan.", {
                description: "To start fresh, create a new splan and delete the old one.",
            })
            return
        }

        setSplans((currentSplans) => currentSplans.filter((splan) => splan.id !== splanId))
        if (selectedSplanId === splanId) {
            const nextSplan = splans.find((splan) => splan.id !== splanId)
            setSelectedSplanId(nextSplan?.id ?? "-1")
        }
    }

    const addSplan = () => {
        if (splans.length >= MAX_SPLANS) {
            toast.error("Maximum number of splans reached (20).")
            return null
        }

        const newSplan = createSplan(splans.length, crypto.randomUUID())
        setSplans((currentSplans) => [...currentSplans, newSplan])
        setSelectedSplanId(newSplan.id)
        return newSplan
    }

    return {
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
    }
}
