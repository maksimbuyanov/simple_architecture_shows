# src/libs/lib-name/adapters

Преобразование вызовов и результатов core в API, удобный потребителю. Здесь могут находиться hooks поверх внешнего сервиса.

## Может импортировать

1. Собственный core, utils и другие adapters без циклов, внешние пакеты, публичные API других libs.

## Кто использует

1. Публичный index, другие adapters и utils этой lib.

## Запрещено

1. Обратная зависимость. Файлы в `core/` не могут импортировать `adapters/`.
2. Чтение storages приложения, вызов tasks и прямой внешний импорт adapter.

## Пример

```ts
// libs/shows-api/adapters/search.ts
import { request } from "../core/request"
import { readDate } from "../utils/read-date"

export async function search(query: string) {
  const result = await request(query)
  if (!result.ok) return result
  const items = result.items.map(item => ({
    id: item.id, premiereDate: readDate(item.first_air_date),
  }))
  return { ok: true, items }
}
```

[Lib](../../README.md)
