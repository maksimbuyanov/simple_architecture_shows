# src/routes/page-name/logic/tasks

Task выполняет одно бизнес-действие. Имя функции начинается с глагола, имя файла соответствует функции в `kebab-case`. Область видимости — только `logic/` одного component, включая его приватные tasks.

## Может импортировать

1. Другие приватные tasks, `../utils/…` и `../storages/…` внутри своей logic.
2. Ресурсы своего уровня через `../../tasks/…`, `../../storages/…` и `../../utils/…`. Ресурсы предков и приложения по алиасу.
3. Публичный API libs, типы и константы. Одна task может вызвать несколько других в рамках одного действия.

## Кто использует

1. Собственный presenter и другие tasks в той же `logic/`.

## Запрещено

1. Доступ к приватной task со стороны View, файлов вне `logic/` или дочернего component.
2. Импорты UI, hooks и presenter. Навигация, уведомления и управление индикатором загрузки.
3. Явный `throw`. Результат с ошибкой возвращается вызывающему коду.

## Пример

```ts
// routes/catalog/logic/tasks/restore-filters.ts
import { readFilters } from "~/libs/preferences"

import { filters } from "../../storages/filters"
import { normalizeQuery } from "../utils/normalize-query"

export function restoreFilters() {
  filters.query = normalizeQuery(readFilters().query)
}
```

Владелец вызывает `./tasks/restore-filters` из `logic/presenter.ts`. Для вызова из потомка перенесите task в [tasks ветки](../../tasks/README.md).

[Все уровни доступа](../../../../README.md) · [Проверка](../../../../../scripts/tasks/README.md)
