# src/routes/page-name/components

UI, который нужен потомкам одного владельца. Каждый component лежит в отдельной папке и имеет публичный `index.tsx`.

## Может импортировать

1. Свой presenter, собственных детей, общие components предков, UI Kit и публичные components из features.
2. Внутри logic доступны общие tasks, utils и storages ветки и её предков.

## Кто использует

1. Владелец через `./components/genre-select`.
2. Потомки владельца через `~/routes/catalog/components/genre-select`. Хотя бы один потребитель должен находиться ниже владельца.

## Запрещено

1. Импорт UI-соседа из той же `components/` или приватной ветки родителя.
2. Доступ извне ветки. Для нескольких routes опубликуйте UI через [feature](../../../features/feature-name/index.md) или [UI Kit](../../../libs/ui-kit/README.md).

## Пример

`catalog/search-bar/index.tsx` и `catalog/filters/index.tsx` импортируют `~/routes/catalog/components/genre-select`. Если только `catalog/index.tsx` использует этот UI, его путь — `./genre-select`.

[Прямой дочерний component](../sub-component/README.md) · [Проверка](../../../../scripts/components/README.md)
