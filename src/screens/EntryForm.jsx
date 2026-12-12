import { useState } from 'react'
import { MILKS, TEMPERATURES, joinCafe, splitCafe, todayISO } from '../constants.js'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import CafeField from '../components/CafeField.jsx'
import FormHeader from '../components/FormHeader.jsx'
import {
  fieldClass,
  inputClass,
  labelClass,
  selectClass,
  submitClass,
  textareaClass,
  toggleOnClass,
} from '../components/formStyles.js'

// entry — существующая запись (редактирование);
// initial — частично заполненные поля (из вишлиста: только кофейня и название).
export default function EntryForm({ entry, initial, suggestions, onSave, onCancel }) {
  const start = entry ?? initial ?? {}
  const cafeStart = splitCafe(start.cafe)

  const [cafeChoice, setCafeChoice] = useState(cafeStart.choice)
  const [cafeCustom, setCafeCustom] = useState(cafeStart.custom)
  const [drinkName, setDrinkName] = useState(start.drinkName ?? '')
  const [temperature, setTemperature] = useState(start.temperature ?? '')
  const [milk, setMilk] = useState(start.milk ?? '')
  const [extras, setExtras] = useState(start.extras ?? '')
  const [price, setPrice] = useState(start.price ?? '')
  const [rating, setRating] = useState(start.rating ?? null)
  const [note, setNote] = useState(start.note ?? '')
  const [date, setDate] = useState(start.date ?? todayISO())
  const [errors, setErrors] = useState({})

  function handleSubmit(e) {
    e.preventDefault()
    const cafe = joinCafe(cafeChoice, cafeCustom)
    const nextErrors = {}
    if (!cafe) nextErrors.cafe = 'Выберите кофейню'
    if (!drinkName.trim()) nextErrors.drinkName = 'Введите название напитка'
    if (!rating) nextErrors.rating = 'Поставьте оценку от 1 до 10'
    // Цена необязательна: пусто → null. Иначе число от 0 и больше (noValidate отключает проверку min="0" браузера)
    const priceValue = price === '' || price === null ? null : Number(price)
    if (priceValue !== null && !Number.isFinite(priceValue)) nextErrors.price = 'Введите цену числом'
    else if (priceValue !== null && priceValue < 0) nextErrors.price = 'Цена не может быть отрицательной'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    onSave({
      cafe,
      drinkName: drinkName.trim(),
      temperature,
      milk,
      extras: extras.trim(),
      price: priceValue,
      rating,
      note: note.trim(),
      date: date || todayISO(),
    })
  }

  return (
    <main className="px-5 pt-5 pb-8">
      <FormHeader title={entry ? 'Изменить запись' : 'Новая запись'} onBack={onCancel} />

      <form className="grid gap-5" onSubmit={handleSubmit} noValidate>
        <CafeField
          choice={cafeChoice}
          custom={cafeCustom}
          onChoiceChange={setCafeChoice}
          onCustomChange={setCafeCustom}
          error={errors.cafe}
        />

        <div className={fieldClass}>
          <Label className={labelClass} htmlFor="drinkName">Название напитка *</Label>
          <Input
            id="drinkName"
            type="text"
            className={inputClass}
            list="drink-suggestions"
            value={drinkName}
            onChange={(e) => setDrinkName(e.target.value)}
            placeholder="Например, матча латте"
            aria-invalid={errors.drinkName ? true : undefined}
          />
          <datalist id="drink-suggestions">
            {suggestions.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
          {errors.drinkName && <p className="text-sm text-destructive">{errors.drinkName}</p>}
        </div>

        <div className={fieldClass} role="group" aria-labelledby="temperature-label">
          <Label className={labelClass} id="temperature-label">Температура</Label>
          {/* Пустое значение = выбор снят повторным нажатием, как раньше */}
          <ToggleGroup
            type="single"
            value={temperature}
            onValueChange={setTemperature}
            spacing={2} className="grid w-full grid-cols-2"
          >
            {Object.entries(TEMPERATURES).map(([value, label]) => (
              <ToggleGroupItem key={value} value={value} className={toggleOnClass}>
                {label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <div className={fieldClass}>
          <Label className={labelClass} htmlFor="milk">Молоко</Label>
          <NativeSelect id="milk" className={selectClass} value={milk} onChange={(e) => setMilk(e.target.value)}>
            <NativeSelectOption value="">— не указано —</NativeSelectOption>
            {MILKS.map((m) => (
              <NativeSelectOption key={m} value={m}>
                {m}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>

        <div className={fieldClass}>
          <Label className={labelClass} htmlFor="extras">Сиропы и добавки</Label>
          <Input
            id="extras"
            type="text"
            className={inputClass}
            value={extras}
            onChange={(e) => setExtras(e.target.value)}
            placeholder="Например, ванильный сироп"
          />
        </div>

        <div className={fieldClass}>
          <Label className={labelClass} htmlFor="price">Цена, ₽</Label>
          <Input
            id="price"
            type="number"
            inputMode="numeric"
            min="0"
            className={inputClass}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            aria-invalid={errors.price ? true : undefined}
          />
          {errors.price && <p className="text-sm text-destructive">{errors.price}</p>}
        </div>

        <div className={fieldClass} role="group" aria-labelledby="rating-label">
          <Label className={labelClass} id="rating-label">Оценка *</Label>
          {/* Повторное нажатие не снимает оценку: пустое значение игнорируем */}
          <ToggleGroup
            type="single"
            value={rating ? String(rating) : ''}
            onValueChange={(v) => v && setRating(Number(v))}
            spacing={1.5}
            className="grid w-full grid-cols-5"
          >
            {Array.from({ length: 10 }, (_, i) => String(i + 1)).map((n) => (
              <ToggleGroupItem key={n} value={n} className={toggleOnClass}>
                {n}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          {errors.rating && <p className="text-sm text-destructive">{errors.rating}</p>}
        </div>

        <div className={fieldClass}>
          <Label className={labelClass} htmlFor="note">Заметка о вкусе</Label>
          <Textarea id="note" rows={3} className={textareaClass} value={note} onChange={(e) => setNote(e.target.value)} />
        </div>

        <div className={fieldClass}>
          <Label className={labelClass} htmlFor="date">Дата</Label>
          <Input id="date" type="date" className={inputClass} value={date} onChange={(e) => setDate(e.target.value)} />
        </div>

        <Button type="submit" className={submitClass}>
          Сохранить
        </Button>
      </form>
    </main>
  )
}
