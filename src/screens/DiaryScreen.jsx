import { CAFES, OTHER_CAFE, TEMPERATURES } from '../constants.js'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import AddButton from '../components/AddButton.jsx'
import { cardButtonClass, screenTitleClass, selectClass } from '../components/formStyles.js'

const ALL = 'all'

function formatDate(iso) {
  if (!iso) return ''
  const [y, m, d] = iso.split('-')
  return `${d}.${m}.${y}`
}

export default function DiaryScreen({ entries, cafeFilter, onCafeFilterChange, onAdd, onEdit, onDelete }) {
  const visible = entries
    .filter((e) => {
      if (cafeFilter === ALL) return true
      if (cafeFilter === OTHER_CAFE) return !CAFES.includes(e.cafe)
      return e.cafe === cafeFilter
    })
    .sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.createdAt - a.createdAt)

  // pb-20 + pb-24 у контейнера = 176px: последняя карточка заканчивается на 24px выше «+» (верх «+» на 152px от низа)
  return (
    <main className="px-5 pt-6 pb-20">
      <h1 className={screenTitleClass}>Дневник</h1>

      <NativeSelect
        className={`${selectClass} mb-4`}
        aria-label="Кофейня"
        value={cafeFilter}
        onChange={(e) => onCafeFilterChange(e.target.value)}
      >
        <NativeSelectOption value={ALL}>Все кофейни</NativeSelectOption>
        {CAFES.map((c) => (
          <NativeSelectOption key={c} value={c}>
            {c}
          </NativeSelectOption>
        ))}
        <NativeSelectOption value={OTHER_CAFE}>{OTHER_CAFE}</NativeSelectOption>
      </NativeSelect>

      {visible.length === 0 ? (
        <p className="mt-10 text-center text-muted-foreground">
          {entries.length === 0 ? 'Пока нет записей. Нажмите «+», чтобы добавить напиток.' : 'Нет записей для этой кофейни.'}
        </p>
      ) : (
        <ul className="grid gap-3">
          {visible.map((e) => {
            const meta = [e.cafe, TEMPERATURES[e.temperature], e.price ? `${e.price} ₽` : null].filter(Boolean)
            const details = [e.milk, e.extras].filter(Boolean)
            return (
              <li key={e.id}>
                <Card className="gap-1.5 py-4">
                  <CardHeader className="px-4">
                    <CardTitle className="text-[17px] font-bold">{e.drinkName}</CardTitle>
                    <CardAction>
                      <Badge className="h-7 bg-accent px-3 text-sm font-bold text-accent-foreground">{e.rating}/10</Badge>
                    </CardAction>
                  </CardHeader>
                  <CardContent className="px-4">
                    <div className="text-sm font-medium text-muted-foreground">{meta.join(' · ')}</div>
                    {details.length > 0 && <div className="text-sm font-medium text-muted-foreground">{details.join(', ')}</div>}
                    {e.note && <p className="mt-2 text-[15px] italic">«{e.note}»</p>}
                  </CardContent>
                  <CardFooter className="justify-between gap-2 px-4 pt-2">
                    <span className="text-sm font-medium text-muted-foreground">{formatDate(e.date)}</span>
                    <span className="flex gap-1.5">
                      <Button type="button" variant="outline" className={cardButtonClass} onClick={() => onEdit(e)}>
                        Изменить
                      </Button>
                      <Button type="button" variant="outline" className={`${cardButtonClass} text-destructive hover:text-destructive`} onClick={() => onDelete(e)}>
                        Удалить
                      </Button>
                    </span>
                  </CardFooter>
                </Card>
              </li>
            )
          })}
        </ul>
      )}

      <AddButton label="Добавить запись" onClick={onAdd} />
    </main>
  )
}
