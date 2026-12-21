# src/routes/page-name/logic

Приватная реализация поведения одного component. Если у component нет своего поведения, папка необязательна.

## Может импортировать

1. [Presenter](presenter.md) использует [tasks](tasks/README.md), [utils](utils/README.md) и [storages](storages/README.md) своей logic.
2. Каждый файл сохраняет ограничения своей роли при обращении к общим ресурсам.

## Кто использует

1. Только [index.tsx](../index.md) владельца импортирует `./logic/presenter`.
2. Остальные файлы logic доступны внутри этой папки по правилам своего слоя.

## Запрещено

1. Доступ из дочернего component, включая его presenter.
2. Обратный импорт `../index`, UI и соседних приватных logic.

## Пример

`catalog/logic/presenter.ts` использует `./tasks/restore-filters`. Для повторного вызова из `catalog/search-bar/logic/presenter.ts` подходит [catalog/tasks](../tasks/README.md).

[Общие hooks приложения](../../../logic/README.md)
