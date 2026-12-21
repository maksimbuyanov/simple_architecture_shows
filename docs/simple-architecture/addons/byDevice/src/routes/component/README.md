# byDevice · src/routes/component

Варианты UI одного route или component. У владельца остаётся свой `index.tsx`. Выбор устройства подготавливает presenter.

## Может импортировать

1. Владелец подключает `./mobile` и `./desktop`.
2. Обе версии используют собственную logic и общие ресурсы владельца по [правилам sub-component](../../../../../src/routes/page-name/sub-component/README.md).

## Кто использует

1. App или родитель подключает владельца по папке. Обе версии импортирует владелец.

## Запрещено

1. Прямые импорты между версиями. Отсутствие `index.tsx` у одной из версий.

## Пример

```text
routes/catalog/
  index.tsx
  logic/presenter.ts
  mobile/index.tsx
  desktop/index.tsx
  components/genre-list/index.tsx
  tasks/search-shows.ts
```

[ByDevice](../../../README.md)
