# src/routes/page-name/logic/storages

Storage содержит поля, простые вычисляемые getters и hooks подписки. Область видимости — только `logic/` одного component, включая его приватные tasks.

## Может импортировать

1. Приватные storages и utils той же logic, ресурсы storages и utils владельца, предков и приложения. Типы и libs для управления состоянием.

## Кто использует

1. Presenter владельца читает данные. Приватные tasks меняют поля, другие storages этой logic могут их читать.

## Запрещено

1. Доступ к этой папке со стороны View, файлов вне `logic/` или дочернего component.
2. Вызовы tasks и presenter, UI, запросы к серверу и методы-мутаторы вроде `setValue` или `reset`.

## Пример

`routes/catalog/logic/storages/draft.ts` хранит черновик до подтверждения. Presenter читает `./storages/draft`, приватная task — `../storages/draft`. Для подписки из дочернего component нужен [storage ветки](../../storages/README.md).

[Все уровни доступа](../../../../README.md) · [Проверка](../../../../../scripts/storages/README.md)
