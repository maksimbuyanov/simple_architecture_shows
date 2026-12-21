# src/tasks/task-name

Папка одной task из нескольких файлов. Один и тот же формат применяется в `src/tasks/`, локальных `tasks/` и `logic/tasks/`.

## Может импортировать

1. `index.ts` импортирует внутренние функции и типы по относительным путям.
2. Все файлы сохраняют ограничения task на том уровне, где она объявлена.

## Кто использует

1. Потребители task импортируют папку по имени.
2. Внутренние файлы доступны только внутри этой task.

## Запрещено

1. Импорт `normalize-query` или `types.ts` из другой task или presenter.
2. Вызов UI и подписки на storages.

## Пример

```text
tasks/search-shows/
  index.ts
  types.ts
  normalize-query.ts
```

В `index.ts` видно, в каком порядке task готовит запрос, выполняет поиск и обновляет результаты.

```ts
// src/tasks/search-shows/index.ts
import { search } from "~/libs/shows-api"
import { results } from "~/storages/results"

import { normalizeQuery } from "./normalize-query"

export async function searchShows(input: string) {
  const query = normalizeQuery(input)
  const result = await search(query)
  if (result.ok) results.items = result.items
  return result
}
```

```ts
// src/tasks/search-shows/normalize-query.ts
export function normalizeQuery(input: string) {
  return input.trim().replace(/\s+/g, " ")
}
```

У `normalizeQuery` один вызов. Имя помогает прочитать сценарий поиска без разбора регулярного выражения. Снаружи по-прежнему доступна только `~/tasks/search-shows`.

Если двум tasks нужна одна и та же нормализация и правила должны меняться вместе, перенесите её в ближайшую доступную `utils/`. Если совпали лишь несколько строк, [сохраните независимость сценариев](../../README.md#читаемость-важнее-dry).

[Общие tasks](../README.md) · [Tasks ветки](../../routes/page-name/tasks/README.md) · [Приватные tasks](../../routes/page-name/logic/tasks/README.md)
