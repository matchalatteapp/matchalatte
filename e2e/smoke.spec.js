// Smoke-тест опубликованного сайта: открывается без ошибок, виден вход,
// базовый сценарий «регистрация → запись → перезагрузка → запись на месте» работает.
// Запуск: npm run test:smoke (адрес — BASE_URL, по умолчанию GitHub Pages, см. playwright.config.js)
import { expect, test } from '@playwright/test'

test('сайт открывается, работает регистрация и запись сохраняется после перезагрузки', async ({ page }) => {
  // Собираем ошибки консоли, исключения страницы и неудачные ответы (4xx/5xx)
  const problems = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') problems.push(`console: ${msg.text()}`)
  })
  page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`))
  page.on('response', (response) => {
    if (response.status() >= 400) problems.push(`HTTP ${response.status()}: ${response.url()}`)
  })

  // 1. Сайт открывается, виден экран входа
  await page.goto('./')
  await expect(page.getByRole('heading', { name: 'Дневник напитков' })).toBeVisible()
  await expect(page.getByText('Вход', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Войти' })).toBeVisible()

  // 2. Регистрация нового пользователя (уникальная тестовая почта на каждый прогон)
  const stamp = Date.now()
  await page.getByRole('button', { name: 'Зарегистрироваться' }).click()
  await page.getByLabel('Имя').fill('Smoke')
  await page.getByLabel('Почта').fill(`smoke-${stamp}@example.com`)
  await page.getByLabel('Пароль').fill('smoke-test-1')
  await page.getByRole('button', { name: 'Создать аккаунт' }).click()

  await expect(page.getByText('Вы вошли как')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Дневник' })).toBeVisible()

  // 3. Добавление записи напитка
  const drinkName = `Матча smoke ${stamp}`
  await page.getByRole('button', { name: 'Добавить запись' }).click()
  await page.getByLabel('Кофейня *').selectOption('Surf Coffee')
  await page.getByLabel('Название напитка *').fill(drinkName)
  await page.getByRole('radio', { name: '9', exact: true }).click()
  await page.getByRole('button', { name: 'Сохранить' }).click()

  await expect(page.getByRole('heading', { name: 'Дневник' })).toBeVisible()
  await expect(page.getByText(drinkName)).toBeVisible()
  await expect(page.getByText('9/10')).toBeVisible()

  // 4. Перезагрузка — сессия и запись на месте
  await page.reload()
  await expect(page.getByText('Вы вошли как')).toBeVisible()
  await expect(page.getByText(drinkName)).toBeVisible()
  await expect(page.getByText('9/10')).toBeVisible()

  // 5. За всё время — ни одной ошибки
  expect(problems).toEqual([])
})
