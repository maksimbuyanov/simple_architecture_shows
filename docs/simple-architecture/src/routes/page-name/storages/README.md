# src/routes/page-name/storages

Storage содержит поля, простые вычисляемые getters и hooks подписки. Область видимости — текущий route и его потомки. Для вложенного component граница проходит по папке этого component.

## Может импортировать

1. Storages и обычные utils этой ветки, предков и приложения. Типы и libs для управления состоянием.

## Кто использует

1. Presenter и общие hooks ветки подписываются на изменения. Tasks владельца и потомков обновляют поля. Другим storages ветки доступны данные.

## Запрещено

1. Доступ извне ветки, к приватной `logic/` владельца или к ресурсам потомка.
2. Вызовы tasks и presenter, UI, запросы к серверу и методы-мутаторы вроде `setValue` или `reset`.

## Пример

`routes/catalog/storages/filters.ts` экспортирует `filters` и `useFilters`. Presenter в `catalog/` читает `../storages/filters`. Для `search-bar/logic/presenter.ts` путь — `~/routes/catalog/storages/filters`. Флаг готовности данных выставляет task, общий индикатор загрузки меняет presenter.

[Все уровни доступа](../../../README.md) · [Проверка](../../../../scripts/storages/README.md)
