export const CAFES = ['Дринкит', 'Surf Coffee', 'Stars Coffee', 'Правда Кофе', 'ВкусВилл Кафе']
export const OTHER_CAFE = 'Другая'

export const MILKS = [
  'Обычное',
  'Овсяное',
  'Миндальное',
  'Кокосовое',
  'Соевое',
  'Фундучное',
  'Банановое',
  'Безлактозное',
  'Без молока',
  'Другое',
]

export const TEMPERATURES = { hot: 'Горячий', cold: 'Холодный' }

// Ключи localStorage — подробно в ARCHITECTURE.md
export const STORAGE_KEYS = {
  users: 'drinkDiary.users',
  session: 'drinkDiary.session',
  // Старые ключи версии без входа: переносятся первому зарегистрированному пользователю
  legacyEntries: 'drinkDiary.entries',
  legacyWishlist: 'drinkDiary.wishlist',
}

// Ключи данных конкретного пользователя
export function userKeys(userId) {
  return {
    entries: `drinkDiary.u.${userId}.entries`,
    wishlist: `drinkDiary.u.${userId}.wishlist`,
  }
}

export function todayISO() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function daysAgoISO(days) {
  const d = new Date()
  d.setDate(d.getDate() - days)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// Демо-данные версии без входа. Новым пользователям не подставляются (см. ARCHITECTURE.md)
export const DEMO_ENTRIES = [
  {
    id: 'demo-1',
    cafe: 'Surf Coffee',
    drinkName: 'Матча латте',
    temperature: 'cold',
    milk: 'Овсяное',
    extras: 'Ванильный сироп',
    price: 340,
    rating: 9,
    note: 'Нежная, не приторная, матча хорошо чувствуется',
    date: daysAgoISO(1),
    createdAt: Date.now() - 1 * 86400000,
  },
  {
    id: 'demo-2',
    cafe: 'Дринкит',
    drinkName: 'Раф лаванда',
    temperature: 'hot',
    milk: 'Обычное',
    extras: 'Лавандовый сироп',
    price: 290,
    rating: 7,
    note: 'Сладковато, в следующий раз попросить меньше сиропа',
    date: daysAgoISO(3),
    createdAt: Date.now() - 3 * 86400000,
  },
  {
    id: 'demo-3',
    cafe: 'Правда Кофе',
    drinkName: 'Флэт уайт',
    temperature: 'hot',
    milk: 'Безлактозное',
    extras: '',
    price: 250,
    rating: 8,
    note: 'Плотный, с ореховыми нотами',
    date: daysAgoISO(6),
    createdAt: Date.now() - 6 * 86400000,
  },
]

export const DEMO_WISHLIST = [
  {
    id: 'demo-w1',
    cafe: 'Stars Coffee',
    drinkName: 'Юдзу-матча',
    note: 'Взять холодную',
    createdAt: Date.now() - 2 * 86400000,
  },
  {
    id: 'demo-w2',
    cafe: 'ВкусВилл Кафе',
    drinkName: 'Бамбл',
    note: '',
    createdAt: Date.now() - 4 * 86400000,
  },
]

// Кофейня хранится одной строкой; в форме она разбита на пункт списка и своё название
export function splitCafe(cafe) {
  if (!cafe) return { choice: '', custom: '' }
  if (CAFES.includes(cafe)) return { choice: cafe, custom: '' }
  return { choice: OTHER_CAFE, custom: cafe }
}

export function joinCafe(choice, custom) {
  return choice === OTHER_CAFE ? custom.trim() : choice
}
