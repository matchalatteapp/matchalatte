// Playwright: smoke-тест опубликованного сайта (npm run test:smoke).
// Адрес берётся из BASE_URL, по умолчанию — сайт на GitHub Pages.
import { defineConfig, devices } from '@playwright/test'

const DEFAULT_URL = 'https://matchalatteapp.github.io/matchalatte/'
// Завершающий «/» обязателен: без него относительный переход './' уйдёт на уровень выше /matchalatte/
const baseURL = (process.env.BASE_URL || DEFAULT_URL).replace(/\/?$/, '/')

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      // Как в ручных проверках: телефон 375×812
      name: 'mobile-chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 812 } },
    },
  ],
})
