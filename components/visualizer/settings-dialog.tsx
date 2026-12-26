"use client"

import { useRef, type ChangeEvent, type ReactNode } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect } from "@/components/ui/native-select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useSettings } from "@/hooks/use-settings"
import { fromCm, toCm } from "@/types/units"
import { UserSettings } from "@/types/settings"

const SETTINGS_CONTENT_CLASSNAME = "max-w-72 py-4 pr-4"

interface SettingsDialogProps {
    trigger: ReactNode
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function SettingsDialog({
    trigger, open, onOpenChange 
}: SettingsDialogProps) {
    const { settings, updateSetting, setCustomFieldImage, resetFieldImage } = useSettings()
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        event.target.value = ""
        if (!file) return
        if (!file.type.startsWith("image/")) {
            toast.error("Please choose an image file.")
            return
        }

        const reader = new FileReader()
        reader.onload = () => {
            if (typeof reader.result !== "string") {
                toast.error("Could not read the selected image!")
                return
            }

            try {
                setCustomFieldImage(reader.result)
            } catch (error) {
                console.error("Could not save the selected field image.", error)
                toast.error("Could not save the field image!")
            }
        }
        reader.onerror = () => toast.error("Could not read the selected image!")
        reader.readAsDataURL(file)
    }

    const updateDimension = (key: keyof UserSettings, value: string) => {
        const displayValue = Number(value)
        if (!Number.isFinite(displayValue) || displayValue <= 0) return
        updateSetting(key, toCm(displayValue, settings.unit))
    }

    const handleResetImage = () => {
        try {
            resetFieldImage()
        } catch (error) {
            console.error("Could not remove the saved field image.", error)
            toast.error("Could not remove the saved field image!")
        }
    }

    const fieldWidth = fromCm(settings.fieldWidthCm, settings.unit)
    const fieldLength = fromCm(settings.fieldLengthCm, settings.unit)

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent className="min-w-1/2 min-h-3/4 grid-rows-[auto_minmax(0,1fr)] px-0 pb-0 gap-0">
                <DialogHeader>
                    <DialogTitle className="ml-4">Options</DialogTitle>
                    <Separator className="mt-3" />
                </DialogHeader>
                <Tabs defaultValue="general" orientation="vertical" className="min-h-56 flex-row items-start gap-4">
                    <TabsList
                        className="w-36 justify-start bg-transparent mt-4 ml-4 gap-2"
                    >
                        <TabsTrigger value="general">General</TabsTrigger>
                        <TabsTrigger value="field">Field</TabsTrigger>
                        <TabsTrigger value="about">About</TabsTrigger>
                    </TabsList>
                    <Separator orientation="vertical" />
                    <TabsContent value="general" className={SETTINGS_CONTENT_CLASSNAME}>
                        <FieldGroup className="gap-4">
                            <Field>
                                <FieldLabel htmlFor="distance-unit">Preferred unit</FieldLabel>
                                <NativeSelect
                                    id="distance-unit"
                                    value={settings.unit}
                                    onChange={(event) =>
                                        updateSetting("unit", event.target.value === "in" ? "in" : "cm")
                                    }
                                >
                                    <option value="cm">Centimeters (cm)</option>
                                    <option value="in">Inches (in)</option>
                                </NativeSelect>
                            </Field>
                        </FieldGroup>
                    </TabsContent>
                    <TabsContent value="field" className={SETTINGS_CONTENT_CLASSNAME}>
                        <FieldGroup className="gap-4">
                            <Field>
                                <FieldLabel htmlFor="field-image">
                                    Field image ({settings.fieldImage === "custom" ? "custom" : "default"})
                                </FieldLabel>
                                <input
                                    ref={fileInputRef}
                                    id="field-image"
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className="sr-only"
                                />
                                <div className="flex flex-row gap-2 w-full">
                                    <Button variant="outline" className="flex-1" onClick={() => fileInputRef.current?.click()}>
                                        Choose image
                                    </Button>
                                    {settings.fieldImage === "custom" && (
                                        <Button variant="outline" className="flex-1" onClick={handleResetImage}>
                                            Use default
                                        </Button>
                                    )}
                                </div>
                            </Field>
                            <div className="flex flex-row gap-4">
                                <Field>
                                    <FieldLabel htmlFor="field-width">Field width ({settings.unit})</FieldLabel>
                                    <Input
                                        id="field-width"
                                        type="number"
                                        min="0.01"
                                        step="any"
                                        value={Number(fieldWidth.toFixed(2))}
                                        onChange={(event) => updateDimension("fieldWidthCm", event.target.value)}
                                        disabled={settings.fieldImage !== "custom"}
                                    />
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor="field-length">Field length ({settings.unit})</FieldLabel>
                                    <Input
                                        id="field-length"
                                        type="number"
                                        min="0.01"
                                        step="any"
                                        value={Number(fieldLength.toFixed(2))}
                                        onChange={(event) => updateDimension("fieldLengthCm", event.target.value)}
                                        disabled={settings.fieldImage !== "custom"}
                                    />
                                </Field>
                            </div>
                        </FieldGroup>
                    </TabsContent>
                    <TabsContent value="about" className={SETTINGS_CONTENT_CLASSNAME}>

                    </TabsContent>
                </Tabs>
            </DialogContent>
        </Dialog>
    )
}
