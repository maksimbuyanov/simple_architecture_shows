# src/routes/page-name

Корень одного route. Совмещает роль публичного входа для router и роль владельца локальных ресурсов.

## Может импортировать

1. [index.tsx](index.md) подключает UI и свой [presenter](logic/presenter.md).
2. Файлы в [logic](logic/README.md) используют приватные ресурсы, ресурсы ветки и приложения.

## Кто использует

1. App подключает `~/routes/page-name`. Внутри flow это делает `index.ts` flow.
2. [Sub-component](sub-component/README.md) и его потомки могут обращаться к [components](components/README.md), [tasks](tasks/README.md), [utils](utils/README.md) и [storages](storages/README.md) своего route.

## Запрещено

1. Импорт `logic/`, [types.ts](types.md) или стилей владельца из потомка.
2. Доступ к коду другого route, включая его общие ресурсы.

## Пример

```text
routes/catalog/
  index.tsx
  types.ts
  styles.css
  logic/presenter.ts
  search-bar/index.tsx
  search-bar/logic/presenter.ts
  components/genre-select/index.tsx
  tasks/search-shows.ts
  storages/filters.ts
  utils/format-query.ts
```

`search-bar/index.tsx` подключает `~/routes/catalog/components/genre-select`. Его presenter вызывает `~/routes/catalog/tasks/search-shows`.

[Стили](styles.md) · [Варианты для устройств](../../../addons/byDevice/README.md)
