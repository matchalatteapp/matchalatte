import { useMemo, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { CafeRatingChart, MonthlySpendChart } from '../components/StatsCharts.jsx'
import { screenTitleClass, toggleOnClass } from '../components/formStyles.js'
import {
  SPEND_MONTHS,
  countDrinks,
  favoriteDrink,
  filterByPeriod,
  formatRub,
  ratingByCafe,
  spendingByMonth,
  totalSpent,
} from '../stats.js'

const PERIODS = [
  { value: 'month', label: 'Этот месяц' },
  { value: 'all', label: 'Всё время' },
]

const MIN_ENTRIES = 2

// Экран «Итоги»: только читает записи текущего пользователя, ничего не сохраняет
export default function StatsScreen({ entries, period, onPeriodChange }) {
  // «Сейчас» фиксируется при открытии экрана, чтобы расчёты не менялись между перерисовками
  const [now] = useState(() => new Date())
  const stats = useMemo(() => {
    const inPeriod = filterByPeriod(entries, period, now)
    return {
      count: countDrinks(inPeriod),
      spent: totalSpent(inPeriod),
      cafes: ratingByCafe(inPeriod),
      months: spendingByMonth(entries, now),
      favorite: favoriteDrink(inPeriod),
    }
  }, [entries, period, now])

  const isEmpty = stats.count < MIN_ENTRIES
  const hasMonthlySpend = stats.months.some((m) => m.sum > 0)

  // pb-10 + pb-24 у контейнера = 136px: строка «Чаще всего» в конце прокрутки остаётся выше тёмных фоновых волн (DESIGN.md, раздел 9)
  return (
    <main className="px-5 pt-6 pb-10">
      <h1 className={screenTitleClass}>Итоги</h1>

      {/* Пустое значение игнорируем: период всегда выбран */}
      <ToggleGroup
        type="single"
        value={period}
        onValueChange={(v) => v && onPeriodChange(v)}
        spacing={2}
        className="mb-4 grid w-full grid-cols-2"
        aria-label="Период"
      >
        {PERIODS.map((p) => (
          <ToggleGroupItem key={p.value} value={p.value} className={toggleOnClass}>
            {p.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      {isEmpty ? (
        <p className="mt-10 px-4 text-center text-muted-foreground">
          {period === 'month' ? 'В этом месяце пока мало записей. ' : 'Пока мало записей. '}
          Когда их будет хотя бы две, здесь появятся итоги.
        </p>
      ) : (
        <div className="grid gap-3">
          <div className="grid grid-cols-2 gap-3">
            <StatCard label="Напитков" value={String(stats.count)} />
            <StatCard
              label="Потрачено"
              value={formatRub(stats.spent.sum)}
              note={stats.spent.withoutPrice > 0 ? `без цены: ${stats.spent.withoutPrice}` : null}
            />
          </div>

          <Card className="gap-2 py-4">
            <CardHeader className="px-4">
              <CardTitle className="text-[17px] font-bold">Где нравится больше</CardTitle>
              <CardDescription className="text-sm font-medium">средняя оценка</CardDescription>
            </CardHeader>
            <CardContent className="px-4">
              <CafeRatingChart data={stats.cafes} />
            </CardContent>
          </Card>

          <Card className="gap-2 py-4">
            <CardHeader className="px-4">
              <CardTitle className="text-[17px] font-bold">Траты по месяцам</CardTitle>
              <CardDescription className="text-sm font-medium">последние {SPEND_MONTHS} месяцев, ₽</CardDescription>
            </CardHeader>
            <CardContent className="px-4">
              {hasMonthlySpend ? (
                <MonthlySpendChart data={stats.months} />
              ) : (
                <p className="py-6 text-center text-muted-foreground">Пока нет трат с указанной ценой</p>
              )}
            </CardContent>
          </Card>

          <p className="px-1 pt-1 text-[15px] font-medium text-muted-foreground">
            {stats.favorite ? (
              <>
                Чаще всего:{' '}
                <span className="font-bold text-foreground">
                  {stats.favorite.name}
                  {stats.favorite.milkPhrase ? ` ${stats.favorite.milkPhrase}` : ''}
                </span>
              </>
            ) : (
              'Пока все напитки разные'
            )}
          </p>
        </div>
      )}
    </main>
  )
}

function StatCard({ label, value, note }) {
  return (
    <Card className="gap-1 py-4">
      <CardContent className="px-4">
        <div className="text-sm font-medium text-muted-foreground">{label}</div>
        <div className="mt-1 text-[26px] leading-tight font-extrabold tracking-[-0.02em] whitespace-nowrap">{value}</div>
        {note && <div className="mt-0.5 text-sm font-medium text-muted-foreground">{note}</div>}
      </CardContent>
    </Card>
  )
}
