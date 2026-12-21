# routes

Папка `src/pages/` запрещена. Перенесите экраны в `src/routes/` и обновите импорты. Имя `pages` ниже по дереву под это правило не попадает.

У каждого route есть публичный вход. App подключает route по папке. Внутри flow шаги подключает его index. Импорты между разными routes запрещены на любой глубине.

Граница определяется полным путём, включая module и flow. Даже одноимённые routes разных modules независимы. В App вход экрана доступен router, внутри flow только его index.

## Нарушение

`routes/favorites/index.tsx` импортирует `~/routes/catalog/show-card`.

## Исправление

Вынести UI в `src/features/shows/components/show-card/`, реэкспортировать его из `features/shows/index.ts` и использовать `~/features/shows` в обоих routes.

[Правила](../../src/routes/README.md) · [Код](check.js) · [Тесты](check.test.js) · [Запуск](../README.md)
