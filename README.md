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
