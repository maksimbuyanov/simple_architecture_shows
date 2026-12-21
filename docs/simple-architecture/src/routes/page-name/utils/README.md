# src/routes/page-name/utils

Вспомогательные функции без самостоятельного бизнес-действия. Область видимости — текущий route и его потомки. Для вложенного component граница проходит по папке этого component. Имя файла описывает функцию. Повторное использование необязательно.

## Может импортировать

1. Другие utils этой ветки, предков и приложения, типы, константы и libs.
2. Для общего hook с ролью presenter допустимы также hooks фреймворка, tasks и storages этой ветки, предков и приложения.

## Кто использует

1. Presenter владельца и его потомков. Обычные функции также доступны tasks, storages и другим utils ветки.

## Запрещено

1. Доступ извне ветки, к приватной `logic/` владельца или к ресурсам потомка.
2. Вызов hooks из task или storage. Зависимости от UI допустимы только для общих hooks.
3. Запись в storage, уведомления и общий файл `utils.ts`.

## Пример

```ts
// routes/catalog/utils/use-search.ts
import { useFilters } from "../storages/filters"
import { searchShows } from "../tasks/search-shows"

export function useSearch() {
  const { query } = useFilters()
  return { onSearch: () => searchShows(query) }
}
```

Presenter в `catalog/` использует `../utils/use-search`, а presenter в `catalog/search-bar/` — `~/routes/catalog/utils/use-search`.

[Все уровни доступа](../../../README.md) · [Проверка](../../../../scripts/utils/README.md)
