import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { configDefaults } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  // Сайт публикуется на GitHub Pages: https://matchalatteapp.github.io/matchalatte/
  // Префикс нужен только сборке (и vite preview). Dev-сервер и тесты остаются на корне — http://localhost:5173/
  base: command === 'build' ? '/matchalatte/' : '/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  // Тесты: Vitest + jsdom + React Testing Library (npm test)
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    css: false,
    // e2e/ — Playwright (npm run test:smoke), не Vitest
    exclude: [...configDefaults.exclude, 'e2e/**'],
  },
}))
