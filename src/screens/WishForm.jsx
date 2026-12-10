import { useState } from 'react'
import { joinCafe } from '../constants.js'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import CafeField from '../components/CafeField.jsx'
import FormHeader from '../components/FormHeader.jsx'
import { fieldClass, inputClass, labelClass, submitClass, textareaClass } from '../components/formStyles.js'

export default function WishForm({ onSave, onCancel }) {
  const [cafeChoice, setCafeChoice] = useState('')
  const [cafeCustom, setCafeCustom] = useState('')
  const [drinkName, setDrinkName] = useState('')
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState({})

  function handleSubmit(e) {
    e.preventDefault()
    const cafe = joinCafe(cafeChoice, cafeCustom)
    const nextErrors = {}
    if (!cafe) nextErrors.cafe = 'Выберите кофейню'
    if (!drinkName.trim()) nextErrors.drinkName = 'Введите название напитка'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    onSave({ cafe, drinkName: drinkName.trim(), note: note.trim() })
  }

  return (
    <main className="px-5 pt-5 pb-8">
      <FormHeader title="Хочу попробовать" onBack={onCancel} />

      <form className="grid gap-5" onSubmit={handleSubmit} noValidate>
        <CafeField
          choice={cafeChoice}
          custom={cafeCustom}
          onChoiceChange={setCafeChoice}
          onCustomChange={setCafeCustom}
          error={errors.cafe}
        />

        <div className={fieldClass}>
          <Label className={labelClass} htmlFor="wishName">Название напитка *</Label>
          <Input
            id="wishName"
            type="text"
            className={inputClass}
            value={drinkName}
            onChange={(e) => setDrinkName(e.target.value)}
            aria-invalid={errors.drinkName ? true : undefined}
          />
          {errors.drinkName && <p className="text-sm text-destructive">{errors.drinkName}</p>}
        </div>

        <div className={fieldClass}>
          <Label className={labelClass} htmlFor="wishNote">Заметка</Label>
          <Textarea id="wishNote" rows={3} className={textareaClass} value={note} onChange={(e) => setNote(e.target.value)} />
        </div>

        <Button type="submit" className={submitClass}>
          Сохранить
        </Button>
      </form>
    </main>
  )
}
