// Расчёты для экрана «Итоги». Только чтение записей, ничего не сохраняется.
// Как считается каждая цифра — в plans/stats.md.
import { CAFES } from './constants.js'

export const OTHER_CAFES_LABEL = 'Другие'
export const MONTHS_SHORT = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек']
export const SPEND_MONTHS = 6

// Фраза о молоке для строки «Чаще всего». null — не упоминать молоко.
const MILK_PHRASES = {
  Обычное: 'на обычном молоке',
  Овсяное: 'на овсяном молоке',
  Миндальное: 'на миндальном молоке',
  Кокосовое: 'на кокосовом молоке',
  Соевое: 'на соевом молоке',
  Фундучное: 'на фундучном молоке',
  Банановое: 'на банановом молоке',
  Безлактозное: 'на безлактозном молоке',
  'Без молока': 'без молока',
  Другое: null,
}

const rubFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 })
const ratingFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 })

export function formatNumber(value) {
  return rubFormat.format(value)
}

export function formatRub(value) {
  return `${rubFormat.format(value)} ₽`
}

export function formatRating(value) {
  return ratingFormat.format(value)
}

function pad(n) {
  return String(n).padStart(2, '0')
}

function monthKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`
}

// «ГГГГ-ММ» записи: из date, а если её нет — из createdAt
function entryMonth(entry) {
  if (typeof entry.date === 'string' && /^\d{4}-\d{2}/.test(entry.date)) return entry.date.slice(0, 7)
  if (Number.isFinite(entry.createdAt)) return monthKey(new Date(entry.createdAt))
  return null
}

function hasPrice(entry) {
  return typeof entry.price === 'number' && Number.isFinite(entry.price)
}

function hasRating(entry) {
  return typeof entry.rating === 'number' && Number.isFinite(entry.rating)
}

// Чем больше, тем свежее запись: сначала по date, потом по createdAt
function freshness(entry) {
  return `${entry.date ?? ''}|${String(entry.createdAt ?? 0).padStart(15, '0')}`
}

// period: 'month' — текущий календарный месяц, 'all' — всё время
export function filterByPeriod(entries, period, now = new Date()) {
  if (period !== 'month') return entries
  const current = monthKey(now)
  return entries.filter((e) => entryMonth(e) === current)
}

export function countDrinks(entries) {
  return entries.length
}

// Сумма только по записям с ценой; записи без цены считаются отдельно
export function totalSpent(entries) {
  let sum = 0
  let withoutPrice = 0
  for (const e of entries) {
    if (hasPrice(e)) sum += e.price
    else withoutPrice += 1
  }
  return { sum, withoutPrice }
}

// Средняя оценка по кофейням: 5 сетей по названию, свои кофейни — одной группой «Другие»
export function ratingByCafe(entries) {
  const groups = new Map()
  for (const e of entries) {
    if (!hasRating(e)) continue
    const name = CAFES.includes(e.cafe) ? e.cafe : OTHER_CAFES_LABEL
    const g = groups.get(name) ?? { cafe: name, total: 0, count: 0 }
    g.total += e.rating
    g.count += 1
    groups.set(name, g)
  }
  return [...groups.values()]
    .map((g) => ({ cafe: g.cafe, count: g.count, average: Math.round((g.total / g.count) * 10) / 10 }))
    .sort((a, b) => b.average - a.average || b.count - a.count)
}

// Траты за последние months календарных месяцев, включая текущий (от старого к новому)
export function spendingByMonth(entries, now = new Date(), months = SPEND_MONTHS) {
  const result = []
  for (let i = months - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    result.push({ key: monthKey(d), label: MONTHS_SHORT[d.getMonth()], sum: 0, isCurrent: i === 0 })
  }
  const byKey = new Map(result.map((m) => [m.key, m]))
  for (const e of entries) {
    if (!hasPrice(e)) continue
    const m = byKey.get(entryMonth(e))
    if (m) m.sum += e.price
  }
  return result
}

// Самый частый напиток и его самое частое молоко. null — если ни одно название не повторяется.
export function favoriteDrink(entries) {
  const groups = new Map()
  for (const e of entries) {
    if (typeof e.drinkName !== 'string' || !e.drinkName.trim()) continue
    const key = e.drinkName.trim().toLowerCase()
    const g = groups.get(key) ?? { items: [] }
    g.items.push(e)
    groups.set(key, g)
  }

  let best = null
  for (const g of groups.values()) {
    g.latest = g.items.reduce((a, b) => (freshness(b) > freshness(a) ? b : a))
    if (
      !best ||
      g.items.length > best.items.length ||
      (g.items.length === best.items.length && freshness(g.latest) > freshness(best.latest))
    ) {
      best = g
    }
  }
  if (!best || best.items.length < 2) return null

  const milkCounts = new Map()
  for (const e of best.items) {
    if (typeof e.milk === 'string' && e.milk) milkCounts.set(e.milk, (milkCounts.get(e.milk) ?? 0) + 1)
  }
  let topMilk = null
  for (const [milk, count] of milkCounts) {
    if (!topMilk || count > milkCounts.get(topMilk)) topMilk = milk
  }

  return {
    name: best.latest.drinkName.trim(),
    milkPhrase: topMilk ? (MILK_PHRASES[topMilk] ?? null) : null,
  }
}
