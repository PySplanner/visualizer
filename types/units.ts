export type DistUnit = "cm" | "in"

export const CM_PER_INCH = 2.54

export function toCm(value: number, unit: DistUnit): number {
    return unit === "in" ? value * CM_PER_INCH : value
}

export function fromCm(value: number, unit: DistUnit): number {
    return unit === "in" ? value / CM_PER_INCH : value
}

export function convertCmToUnitLabel(unitLabel: string, unit: DistUnit): string {
    return unitLabel.startsWith("cm") ? unitLabel.replace(/^cm/, unit) : unitLabel
}