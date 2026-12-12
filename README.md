# Дневник напитков

Мобильное веб-приложение для записи напитков из сетевых кофеен: дневник с оценками, список «Хочу попробовать» и мини-статистика «Итоги». React + Vite + shadcn/ui + Tailwind CSS.

Бэкенда нет: все данные хранятся в браузере (localStorage). Вход и регистрация — демо-имитация без сервера, не используйте настоящие пароли.

**Сайт:** https://matchalatteapp.github.io/matchalatte/ (появится после первого успешного деплоя)

## Требования

Node.js LTS и npm.

## Установка

В корне репозитория:

```bash
npm install
```

## Запуск

```bash
npm run dev
```

Адрес: http://localhost:5173

## Сборка и проверки

```bash
npm run build
```

```bash
npm run lint
```

## Публикация на GitHub Pages

Каждый push в ветку `main` запускает workflow [.github/workflows/deploy.yml](.github/workflows/deploy.yml): `npm ci` → `npm run lint` → `npm test` → `npm run build` → публикация папки `dist` на GitHub Pages. Если линтер, тесты или сборка падают, сайт не обновляется. Workflow можно запустить и вручную на вкладке Actions.

Один раз нужно включить Pages в настройках репозитория: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

Сборка использует префикс `base: '/matchalatte/'` (`vite.config.js`), потому что сайт открывается по адресу `/matchalatte/`. Dev-сервер и тесты работают без префикса, на http://localhost:5173/.

Проверить собранный сайт локально:

```bash
npm run build
```

```bash
npm run preview
```

Адрес: http://localhost:4173/matchalatte/

## Тесты

Автотесты на Vitest + React Testing Library (jsdom):

```bash
npm test
```

Режим наблюдения (перезапуск при изменениях):

```bash
npm run test:watch
```

Что покрыто сейчас:
- `src/stats.test.js` — расчёты экрана «Итоги»;
- `src/auth.test.js` — регистрация, вход, сессия и перенос старых данных;
- `src/useLocalStorage.test.jsx` — сохранение и битые данные;
- `src/DiaryApp.test.jsx` — сценарии «Новая запись» и «Попробовала».

Ручные проверки в браузере на 375px описаны в разделе 8 [PRD.md](PRD.md). План следующих тестов — в [plans/tests.md](plans/tests.md).

## Документы

- [PRD.md](PRD.md) — сценарии, экраны, функции, проверки и ход работы.
- [DESIGN.md](DESIGN.md) — визуальный стиль.
- [ARCHITECTURE.md](ARCHITECTURE.md) — устройство приложения и данные.
- [CLAUDE.md](CLAUDE.md) — правила работы над проектом.
- [plans/](plans/) — планы этапов.
