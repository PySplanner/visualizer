import type { SplanConstant } from "@/types/geometry"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Button } from "../ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "../ui/input-group";

type ConstantsEditorProps = {
  constants: SplanConstant[];
  setConstants: (constants: SplanConstant[]) => void
};

export default function ConstantsEditor({
  constants,
  setConstants,
}: ConstantsEditorProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const digitsOnly = e.target.value.replace(/\D/g, "")
    const newValue = digitsOnly === "" ? 0 : parseFloat(digitsOnly)
    const updatedConstants = [...constants]
    updatedConstants[index].value = newValue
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
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder={constant.default.toString()}
                onChange={(e) => handleChange(e, index)}
                value={constant.value}
              />
              <InputGroupAddon align="inline-end">
                <InputGroupText>{constant.unit}</InputGroupText>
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