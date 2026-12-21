# src/tasks/task-name

Папка одной task из нескольких файлов. Один и тот же формат применяется в `src/tasks/`, локальных `tasks/` и `logic/tasks/`.

## Может импортировать

1. `index.ts` импортирует внутренние функции и типы по относительным путям.
2. Все файлы сохраняют ограничения task на том уровне, где она объявлена.

## Кто использует

1. Потребители task импортируют папку по имени.
2. Внутренние файлы доступны только внутри этой task.

## Запрещено

1. Импорт `prepare-request` или `types.ts` из другой task или presenter.
2. Вызов UI и подписки на storages.

## Пример

```text
tasks/search-shows/
  index.ts
  types.ts
  prepare-request.ts
```

`index.ts` подключает `./prepare-request`. Внешний импорт — `~/tasks/search-shows`. Общие для двух tasks функции выносятся в ближайшую доступную `utils/`.

[Общие tasks](../README.md) · [Tasks ветки](../../routes/page-name/tasks/README.md) · [Приватные tasks](../../routes/page-name/logic/tasks/README.md)
