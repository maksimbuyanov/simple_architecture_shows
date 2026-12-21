# src/routes/page-name/tasks

Task выполняет одно бизнес-действие. Имя функции начинается с глагола, имя файла соответствует функции в `kebab-case`. Область видимости — текущий route и его потомки. Для вложенного component граница проходит по папке этого component.

## Может импортировать

1. Соседние tasks через `./…`, общие для ветки `../utils/…` и `../storages/…`.
2. Ресурсы предков, если владелец вложен, и общие tasks, utils и storages приложения через `~/…`.
3. Публичный API libs, типы и константы. Одна task может вызвать несколько других в рамках одного действия.

## Кто использует

1. Presenter и tasks владельца и его потомков. Общий hook из `utils/` этой ветки также может вызывать task.

## Запрещено

1. Доступ извне ветки, к приватной `logic/` владельца или к ресурсам потомка.
2. Импорты UI, hooks и presenter. Навигация, уведомления и управление индикатором загрузки.
3. Явный `throw`. Результат с ошибкой возвращается вызывающему коду.

## Пример

```ts
// routes/catalog/tasks/search-shows.ts
import { search } from "~/libs/shows-api"

import { results } from "../storages/results"

export async function searchShows(query: string) {
  const result = await search(query)
  if (result.ok) results.items = result.items
  return result
}
```

В `catalog/logic/presenter.ts` импорт идёт из `../tasks/search-shows`. В `catalog/search-bar/logic/presenter.ts` — из `~/routes/catalog/tasks/search-shows`.

[Все уровни доступа](../../../README.md) · [Проверка](../../../../scripts/tasks/README.md)
