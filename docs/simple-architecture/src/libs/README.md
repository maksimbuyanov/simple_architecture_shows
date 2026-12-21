# src/libs

Lib изолирует внешний API или объединяет функции одной предметной области. Каждая lib предоставляет публичный `index.ts`. Папки внутри необязательны.

## Может импортировать

1. Внешние пакеты, другие libs через публичные входы, собственные файлы по относительному пути.
2. Внешние исходники из `librarySources` только для указанной lib.

## Кто использует

1. Main, App, presenter, tasks, utils, storages и другие libs по публичному контракту. Для View разрешён [UI Kit](ui-kit/README.md).

## Запрещено

1. Зависимости от продуктовых слоёв, включая tasks, storages и routes.
2. Подключение чужого `core/` или `adapters/`. Внутри lib нельзя импортировать свой `index.ts`.

## Пример

```text
libs/shows-api/
  index.ts
  core/request.ts
  adapters/search.ts
  utils/read-date.ts
```

Внешний импорт — `import { search } from "~/libs/shows-api"`. Для набора функций достаточно `index.ts` и `utils/`.

[Публичный вход](lib-name/index.md) · [Core](lib-name/core/README.md) · [Adapters](lib-name/adapters/README.md) · [Utils](lib-name/utils/README.md) · [Проверка](../../scripts/libs/README.md)
