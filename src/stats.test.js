import { describe, expect, it } from 'vitest'
import {
  countDrinks,
  favoriteDrink,
  filterByPeriod,
  formatRating,
  formatRub,
  ratingByCafe,
  spendingByMonth,
  totalSpent,
} from './stats.js'

// «Сейчас» для тестов фиксировано: 21 ноября 2026, середина дня по местному времени
const NOW = new Date(2026, 10, 21, 12, 0)

// Запись с обязательными полями; остальное — по месту
function entry(fields) {
  return { id: crypto.randomUUID(), cafe: 'Surf Coffee', drinkName: 'Латте', rating: 8, date: '2026-11-10', createdAt: 0, ...fields }
}

describe('filterByPeriod', () => {
  it('«Этот месяц» берёт записи текущего месяца по полю date', () => {
    const list = [entry({ date: '2026-11-01' }), entry({ date: '2026-11-30' }), entry({ date: '2026-10-31' }), entry({ date: '2026-12-01' })]
    expect(filterByPeriod(list, 'month', NOW).map((e) => e.date)).toEqual(['2026-11-01', '2026-11-30'])
  })

  it('без date использует createdAt', () => {
    const list = [entry({ date: undefined, createdAt: new Date(2026, 10, 5).getTime() }), entry({ date: undefined, createdAt: new Date(2026, 9, 5).getTime() })]
    expect(filterByPeriod(list, 'month', NOW)).toHaveLength(1)
  })

  it('«Всё время» возвращает все записи', () => {
    const list = [entry({ date: '2025-01-01' }), entry({ date: '2026-11-10' })]
    expect(filterByPeriod(list, 'all', NOW)).toHaveLength(2)
    expect(countDrinks(list)).toBe(2)
  })
})

describe('totalSpent', () => {
  it('складывает только настоящие цены и считает записи без цены', () => {
    const list = [entry({ price: 340 }), entry({ price: 300 }), entry({ price: null }), entry({ price: undefined }), entry({ price: '' }), entry({ price: NaN })]
    expect(totalSpent(list)).toEqual({ sum: 640, withoutPrice: 4 })
  })

  it('цена 0 — это цена, а не «без цены»', () => {
    expect(totalSpent([entry({ price: 0 })])).toEqual({ sum: 0, withoutPrice: 0 })
  })

  it('пустой список — 0 и 0', () => {
    expect(totalSpent([])).toEqual({ sum: 0, withoutPrice: 0 })
  })
})

describe('ratingByCafe', () => {
  it('считает среднюю, округляет до 0,1 и сортирует по убыванию', () => {
    const list = [
      entry({ cafe: 'Surf Coffee', rating: 9 }),
      entry({ cafe: 'Surf Coffee', rating: 8 }),
      entry({ cafe: 'Дринкит', rating: 7 }),
      entry({ cafe: 'Кофейня у дома', rating: 6 }),
    ]
    expect(ratingByCafe(list)).toEqual([
      { cafe: 'Surf Coffee', count: 2, average: 8.5 },
      { cafe: 'Дринкит', count: 1, average: 7 },
      { cafe: 'Другие', count: 1, average: 6 },
    ])
  })

  it('все свои кофейни попадают в одну группу «Другие»', () => {
    const list = [entry({ cafe: 'Кофейня у дома', rating: 6 }), entry({ cafe: 'Ларёк у метро', rating: 9 })]
    expect(ratingByCafe(list)).toEqual([{ cafe: 'Другие', count: 2, average: 7.5 }])
  })

  it('при равной средней выше та кофейня, где записей больше', () => {
    const list = [entry({ cafe: 'Дринкит', rating: 8 }), entry({ cafe: 'Surf Coffee', rating: 8 }), entry({ cafe: 'Surf Coffee', rating: 8 })]
    expect(ratingByCafe(list).map((g) => g.cafe)).toEqual(['Surf Coffee', 'Дринкит'])
  })

  it('округляет до одного знака: 7, 8, 8 → 7,7', () => {
    const list = [entry({ rating: 7 }), entry({ rating: 8 }), entry({ rating: 8 })]
    expect(ratingByCafe(list)[0].average).toBe(7.7)
  })
})

describe('spendingByMonth', () => {
  it('всегда 6 месяцев, последний — текущий', () => {
    const months = spendingByMonth([], NOW)
    expect(months.map((m) => m.label)).toEqual(['июн', 'июл', 'авг', 'сен', 'окт', 'ноя'])
    expect(months.map((m) => m.isCurrent)).toEqual([false, false, false, false, false, true])
  })

  it('суммирует цены по месяцам и не учитывает записи вне окна и без цены', () => {
    const list = [
      entry({ date: '2026-11-20', price: 340 }),
      entry({ date: '2026-11-10', price: 550 }),
      entry({ date: '2026-10-15', price: 3500 }),
      entry({ date: '2026-08-03', price: null }),
      entry({ date: '2026-05-31', price: 999 }),
    ]
    const sums = Object.fromEntries(spendingByMonth(list, NOW).map((m) => [m.key, m.sum]))
    expect(sums).toEqual({ '2026-06': 0, '2026-07': 0, '2026-08': 0, '2026-09': 0, '2026-10': 3500, '2026-11': 890 })
  })

  it('переходит через год: в январе окно с августа прошлого года', () => {
    const months = spendingByMonth([], new Date(2027, 0, 15))
    expect(months.map((m) => m.key)).toEqual(['2026-08', '2026-09', '2026-10', '2026-11', '2026-12', '2027-01'])
  })
})

describe('favoriteDrink', () => {
  it('находит самый частый напиток без учёта регистра и пробелов, с молоком', () => {
    const list = [
      entry({ drinkName: 'Матча латте', milk: 'Овсяное', date: '2026-11-20' }),
      entry({ drinkName: ' матча латте ', milk: 'Овсяное', date: '2026-11-10' }),
      entry({ drinkName: 'Раф', milk: 'Обычное' }),
    ]
    expect(favoriteDrink(list)).toEqual({ name: 'Матча латте', milkPhrase: 'на овсяном молоке' })
  })

  it('«Без молока» → «без молока», пустое молоко и «Другое» → без фразы', () => {
    expect(favoriteDrink([entry({ drinkName: 'Флэт уайт', milk: 'Без молока' }), entry({ drinkName: 'Флэт уайт', milk: 'Без молока' })]).milkPhrase).toBe('без молока')
    expect(favoriteDrink([entry({ drinkName: 'Флэт уайт', milk: '' }), entry({ drinkName: 'Флэт уайт' })]).milkPhrase).toBeNull()
    expect(favoriteDrink([entry({ drinkName: 'Флэт уайт', milk: 'Другое' }), entry({ drinkName: 'Флэт уайт', milk: 'Другое' })]).milkPhrase).toBeNull()
  })

  it('при равенстве выигрывает напиток со свежей записью', () => {
    const list = [
      entry({ drinkName: 'Раф', date: '2026-11-01' }),
      entry({ drinkName: 'Раф', date: '2026-11-02' }),
      entry({ drinkName: 'Капучино', date: '2026-11-03' }),
      entry({ drinkName: 'Капучино', date: '2026-11-20' }),
    ]
    expect(favoriteDrink(list).name).toBe('Капучино')
  })

  it('если ни одно название не повторяется — null', () => {
    expect(favoriteDrink([entry({ drinkName: 'Раф' }), entry({ drinkName: 'Капучино' })])).toBeNull()
    expect(favoriteDrink([])).toBeNull()
  })
})

describe('форматы', () => {
  it('рубли с неразрывными пробелами: «3 840 ₽»', () => {
    expect(formatRub(3840)).toMatch(/^3[  ]840 ₽$/)
    expect(formatRub(0)).toBe('0 ₽')
  })

  it('оценки с запятой, целые без «,0»', () => {
    expect(formatRating(8.5)).toBe('8,5')
    expect(formatRating(7)).toBe('7')
  })
})
