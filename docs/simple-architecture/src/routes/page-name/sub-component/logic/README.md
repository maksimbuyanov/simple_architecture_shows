# src/routes/page-name/sub-component/logic

Приватное поведение вложенного component. Путь до ресурсов предка не зависит от глубины вложенности.

## Может импортировать

1. Собственные `./tasks/…`, `./utils/…` и `./storages/…` из presenter.
2. Ресурсы своей ветки через `../tasks/…`, `../utils/…`, `../storages/…`.
3. Ресурсы предков через алиас и общие ресурсы приложения по [правилам presenter](../../logic/presenter.md).

## Кто использует

1. Собственный `index.tsx` подключает `./logic/presenter`. Приватные функции использует только эта logic.

## Запрещено

1. Импорт `~/routes/catalog/logic/presenter` или `~/routes/catalog/logic/tasks/restore-filters`.
2. Вызов своего presenter из родителя.

## Пример

```ts
// routes/catalog/search-bar/logic/presenter.ts
import { useFilters } from "~/routes/catalog/storages/filters"
import { searchShows } from "~/routes/catalog/tasks/search-shows"

export function usePresenter() {
  const { query } = useFilters()
  return { query, onSearch: () => searchShows(query) }
}
```

[Владелец](../README.md)
