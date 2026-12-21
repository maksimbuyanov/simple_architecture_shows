# src/app

App собирает приложение. Включает `index.tsx`, [router](router.md), глобальные стили и при необходимости [providers](providers/README.md).

## Может импортировать

1. Публичные routes и flows через router. Входы из modules подключаются по полному пути.
2. Публичные components из features, libs, providers и разрешённые пакеты UI.

## Кто использует

1. [main](../main.ts.md) подключает `./app`. Файлы внутри app могут использовать локальные настройки.

## Запрещено

1. Прямые импорты tasks, storages и main.
2. Обратные импорты app из других слоёв. Для общего API навигации используется lib.

## Пример

```text
app/
  index.tsx
  styles.css
  router.ts
  providers/theme.tsx
```

`app/index.tsx` подключает `./router`, `./providers/theme`, `./styles.css` и `~/features/alerts`.

[Проверка](../../scripts/app/README.md)
