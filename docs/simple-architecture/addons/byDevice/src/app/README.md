# byDevice · src/app

Два набора маршрутов для разных устройств. App выбирает один при запуске.

## Может импортировать

1. Публичные routes и flows, API навигации, общие настройки из `app/router/`.

## Кто использует

1. Только App выбирает версию router.

## Запрещено

1. Импорт из соседней версии или приватных файлов route. Обе версии требуют `index.ts`.

## Пример

```text
app/
  index.tsx
  router/
    mobile/index.ts
    desktop/index.ts
    shared.ts
```

Обе версии могут подключить `~/routes/favorites` или `../shared`.

[ByDevice](../../README.md) · [App](../../../../src/app/README.md)
