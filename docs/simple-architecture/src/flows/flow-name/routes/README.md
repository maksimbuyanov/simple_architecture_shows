# src/flows/flow-name/routes

Каждая папка в `routes/` — отдельный шаг flow с собственным `index.tsx`. На шаг распространяются [правила route](../../../routes/page-name/README.md).

## Может импортировать

1. View использует локальный UI и общие components своего flow.
2. Presenter работает с ресурсами шага, общими tasks, utils и storages flow, доступными ресурсами module и приложения.
3. Task шага может обновлять общий storage flow. Приватные utils шага получают данные аргументами.

## Кто использует

1. Только `index.ts` данного flow подключает шаги.

## Запрещено

1. Импорт другого шага или его приватных данных.
2. Импорт шага в App в обход flow.

## Пример

`email/logic/presenter.ts` вызывает `~/flows/verify-email/tasks/send-code`. Эта task записывает адрес в `../storages/draft`. В `confirm/logic/presenter.ts` адрес доступен через `~/flows/verify-email/storages/draft`.

[Вход flow](../index.md)
