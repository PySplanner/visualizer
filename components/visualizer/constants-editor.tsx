import type { SplanConstant } from "@/types/geometry"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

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
    <FieldGroup className="grid grid-cols-2 px-2">
      {constants.map((constant, index) => (
        <Field key={index}>
          <FieldLabel>{constant.name}</FieldLabel>
          <Input 
            id={constant.name}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder={constant.default.toString()}
            onChange={(e) => handleChange(e, index)}
            value={constant.value}
          />
        </Field>
      ))}
    </FieldGroup>
  )
}