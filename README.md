# Simple Arch

SPA на React 19 с архитектурой в духе VIPER для фронтенда.

## Стек

- React 19 + TypeScript + Vite
- React Router (SPA, `createBrowserRouter`)
- Mantine (`@mantine/core`, `@mantine/hooks`, `@mantine/notifications`)
- Biome (линтер + форматтер)

## Скрипты

- `npm run dev` — дев-сервер
- `npm run build` — сборка
- `npm run build:pages` — сборка для GitHub Pages (base `/simple_architecture_shows/`)
- `npm run lint` — линт Biome
- `npm run format` — форматирование
- `npm run check` — линт + формат + organize imports (с автофиксом)

## Структура

```
src/
  app/          — провайдеры, роутер, загрузки уровня приложения
  backend/      — «локальный backend» в Service Worker
  logic/        — общие кросс-фичевые хуки
  modules/      — страницы и фичи (shows-search, auth)
  storages/     — супер-общие сторы (user)
  tasks/        — общие кросс-фичевые tasks
  utils/        — общие инфраструктурные примитивы (request-guard)
docs/
  architecture/ — переиспользуемые архитектурные правила
  project/      — документация домена, backend, авторизации
  lessons/      — уроки (еженедельно)
  homework/     — домашние задания (еженедельно)
```

## Chaos-режим (искусственные ошибки backend)

Для проверки UX ошибок «локальный backend» (Service Worker) умеет
искусственно ронять запросы. Настройка — через localStorage страницы
(сам SW доступа к localStorage не имеет, поэтому клиент прикладывает
значение к каждому запросу в `meta.failEvery`):

```js
localStorage.setItem("backend.failEvery", "10"); // каждый 10-й запрос падает
localStorage.removeItem("backend.failEvery"); // выключить (по умолчанию выключено)
```

- Ключ есть и это целое число `N ≥ 1` — каждый N-й запрос отвечает ошибкой
  `INTERNAL` с пометкой `Chaos: ...`.
- Ключа нет или значение не число — искусственных ошибок нет.
- Счётчик запросов живёт в памяти Service Worker и сбрасывается при его
  перезапуске.

## GitHub Pages

Проект публикуется по подпути `/<repo>/`, поэтому для сборки задаётся
`PUBLIC_BASE_PATH`; в dev и обычном `npm run build` база остаётся `/`.
Локально: `npm run build:pages` — собирает `dist/`, добавляет `404.html`
(SPA-fallback для прямых ссылок вроде `/<repo>/login`) и `.nojekyll`.

### Деплой через GitHub Actions

Пуш в `main` (или ручной запуск) запускает workflow
`.github/workflows/deploy-pages.yml`, который собирает сайт и выкладывает
`dist/`.

1. Settings → Secrets and variables → Actions → New repository secret:
   `TMDB_API_KEY` = ключ TMDB.
2. Settings → Pages → Source: **GitHub Actions**.
3. Пуш в `main` или Actions → Deploy to GitHub Pages → Run workflow.

Ключ берётся из секрета на этапе сборки и не попадает в git-историю.

⚠️ GitHub Pages — статический хостинг: собранный `sw.js` всё равно содержит
ключ, потому что уходит в браузер. Любой посетитель может его извлечь — это
ограничение статики, а не сборки. Секрет защищает репозиторий и историю git,
но не сам сайт. Чтобы ключ вообще не попадал в браузер, нужен серверный
прокси (например, Cloudflare Worker), который добавляет ключ на своей
стороне.

Если репозиторий переименован, обновите `PUBLIC_BASE_PATH` в скрипте
`build:pages`.
