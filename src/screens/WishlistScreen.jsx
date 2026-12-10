import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import AddButton from '../components/AddButton.jsx'
import { cardButtonClass, screenTitleClass } from '../components/formStyles.js'

export default function WishlistScreen({ wishlist, onAdd, onTried, onDelete }) {
  const sorted = [...wishlist].sort((a, b) => b.createdAt - a.createdAt)

  // pb-20 + pb-24 у контейнера = 176px: последняя карточка заканчивается на 24px выше «+» (верх «+» на 152px от низа)
  return (
    <main className="px-5 pt-6 pb-20">
      <h1 className={screenTitleClass}>Хочу попробовать</h1>

      {sorted.length === 0 ? (
        <p className="mt-10 text-center text-muted-foreground">Список пуст. Нажмите «+», чтобы добавить напиток.</p>
      ) : (
        <ul className="grid gap-3">
          {sorted.map((w) => (
            <li key={w.id}>
              <Card className="gap-1.5 py-4">
                <CardHeader className="px-4">
                  <CardTitle className="text-[17px] font-bold">{w.drinkName}</CardTitle>
                </CardHeader>
                <CardContent className="px-4">
                  <div className="text-sm font-medium text-muted-foreground">{w.cafe}</div>
                  {w.note && <p className="mt-2 text-[15px] italic">«{w.note}»</p>}
                </CardContent>
                <CardFooter className="justify-end gap-2 px-4 pt-2">
                  <Button type="button" variant="outline" className={`${cardButtonClass} border-primary text-primary hover:bg-accent hover:text-accent-foreground`} onClick={() => onTried(w)}>
                    Попробовала
                  </Button>
                  <Button type="button" variant="outline" className={`${cardButtonClass} text-destructive hover:text-destructive`} onClick={() => onDelete(w)}>
                    Удалить
                  </Button>
                </CardFooter>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <AddButton label="Добавить в список" onClick={onAdd} />
    </main>
  )
}
