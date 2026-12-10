import { CAFES, OTHER_CAFE } from '../constants.js'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { fieldClass, inputClass, labelClass, selectClass } from './formStyles.js'

// Выбор кофейни: одна из 5 сетей или «Другая» с полем для названия.
// choice — пункт списка, custom — название, если выбрана «Другая».
export default function CafeField({ choice, custom, onChoiceChange, onCustomChange, error }) {
  return (
    <div className={fieldClass}>
      <Label htmlFor="cafe" className={labelClass}>Кофейня *</Label>
      <NativeSelect
        id="cafe"
        className={selectClass}
        value={choice}
        onChange={(e) => onChoiceChange(e.target.value)}
        aria-invalid={error ? true : undefined}
      >
        <NativeSelectOption value="">— выберите —</NativeSelectOption>
        {CAFES.map((c) => (
          <NativeSelectOption key={c} value={c}>
            {c}
          </NativeSelectOption>
        ))}
        <NativeSelectOption value={OTHER_CAFE}>{OTHER_CAFE}</NativeSelectOption>
      </NativeSelect>
      {choice === OTHER_CAFE && (
        <Input
          type="text"
          className={inputClass}
          placeholder="Название кофейни"
          value={custom}
          onChange={(e) => onCustomChange(e.target.value)}
          aria-label="Название другой кофейни"
        />
      )}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  )
}
