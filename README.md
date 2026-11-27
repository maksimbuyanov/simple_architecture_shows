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
- `npm run lint` — линт Biome
- `npm run format` — форматирование
- `npm run check` — линт + формат + organize imports (с автофиксом)

## Структура

```
src/
  app/
    providers/  — глобальные провайдеры (Mantine, уведомления)
    router/     — конфигурация маршрутов
  pages/        — страницы приложения
  shared/
    ui/         — переиспользуемые UI-компоненты
docs/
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
