import type { SplanConstant } from "@/types/geometry"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { convertCmToUnitLabel, fromCm, toCm, type DistUnit } from "@/types/units"

type ConstantsEditorProps = {
  constants: SplanConstant[];
  unit: DistUnit;
  setConstants: (constants: SplanConstant[]) => void
};

export default function ConstantsEditor({
  constants,
  unit,
  setConstants,
}: ConstantsEditorProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const displayValue = e.target.value === "" ? 0 : Number(e.target.value)
    if (!Number.isFinite(displayValue)) return
    const updatedConstants = [...constants]
    const constant = updatedConstants[index]
    updatedConstants[index] = {
      ...constant,
      value: constant.unit?.startsWith("cm")
        ? toCm(displayValue, unit)
        : displayValue,
    }
    setConstants(updatedConstants)
  }

  return (
    <div className="px-2">
      <FieldGroup className="grid grid-cols-2 gap-x-4 gap-y-4">
        {constants.map((constant, index) => (
          <Field key={index} className="gap-2">
            <FieldLabel className="text-muted-foreground">{constant.name}</FieldLabel>
            <InputGroup>
              <InputGroupInput
                id={constant.name}
                type="number"
                inputMode="decimal"
                step={constant.unit?.startsWith("cm")
                  ? fromCm(constant.step, unit)
                  : constant.step}
                placeholder={(constant.unit?.startsWith("cm")
                  ? fromCm(constant.default, unit)
                  : constant.default
                ).toString()}
                onChange={(e) => handleChange(e, index)}
                value={constant.unit?.startsWith("cm")
                  ? Number(fromCm(constant.value, unit).toFixed(2))
                  : constant.value}
              />
              <InputGroupAddon align="inline-end">
                <InputGroupText>
                  {constant.unit ? convertCmToUnitLabel(constant.unit, unit) : ""}
                </InputGroupText>
              </InputGroupAddon>
            </InputGroup>
          </Field>
        ))}
      </FieldGroup>
      <Button 
        variant="outline"
        className="mt-4 w-full"
        onClick={() => setConstants(constants.map(c => ({ ...c, value: c.default })))}
      >
          Reset to Defaults
      </Button>
    </div>
  )
}