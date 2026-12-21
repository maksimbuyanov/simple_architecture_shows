# src/routes/page-name/logic/presenter.ts

Функция `presenter` или hook `usePresenter`. Принимает props, подписывается на состояние и возвращает данные и callbacks для View. Файл в обоих случаях называется `presenter.ts`.

## Может импортировать

1. Приватные [tasks](tasks/README.md), [utils](utils/README.md) и [storages](storages/README.md) через `./tasks/…`, `./utils/…` и `./storages/…`.
2. Ресурсы своей ветки через `../tasks/…`, `../utils/…` и `../storages/…`.
3. Ресурсы предка по алиасу. Например, в `catalog/search-bar/logic/presenter.ts` доступны `~/routes/catalog/tasks/search-shows`, `~/routes/catalog/utils/format-query` и `~/routes/catalog/storages/filters`.
4. Общие `~/tasks/…`, `~/utils/…`, `~/storages/…`, `~/logic/…`, API libs и разрешённые hooks фреймворка.
5. Типы своего component через `../types`.
6. Tasks, utils и подписки на storages, которые feature [реэкспортирует из index.ts](../../../features/feature-name/index.md). Например, `import { addAlert } from "~/features/alerts"`.

## Кто использует

1. Только [index.tsx владельца](../index.md) через `./logic/presenter`.

## Запрещено

1. Импорт View, чужой logic и [внутренних файлов feature](../../../features/feature-name/index.md).
2. Изменение бизнес-данных напрямую. Presenter читает storages и вызывает task для записи. Состоянием UI, включая общий индикатор загрузки, управляет presenter.

## Пример

```ts
import { useFilters } from "../storages/filters"
import { searchShows } from "../tasks/search-shows"
import type { Props } from "../types"

export function usePresenter({ title }: Props) {
  const { query } = useFilters()
  const onSearch = () => searchShows(query)
  return { title, onSearch }
}
```

Имена обработчиков начинаются с `on` или `handle`. Уведомления и навигация после завершения task остаются здесь.

[Проверка](../../../../scripts/logic/README.md)
