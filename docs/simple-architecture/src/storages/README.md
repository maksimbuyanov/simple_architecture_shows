# src/storages

Storage содержит поля, простые вычисляемые getters и hooks подписки. Область видимости — всё приложение.

## Может импортировать

1. Другие общие storages, utils без hooks, типы и libs для управления состоянием.

## Кто использует

1. Presenter и hooks из `src/logic` и `utils/` веток читают данные. Tasks меняют бизнес-данные. Другие storages могут читать поля.

## Запрещено

1. Зависимость от конкретного route, feature, module, flow или их локальных ресурсов.
2. Вызовы tasks и presenter, UI, запросы к серверу и методы-мутаторы вроде `setValue` или `reset`.

## Пример

```ts
// src/storages/favorites.ts
export const favorites = {
  ids: [] as number[],
  get count() { return this.ids.length },
}
```

Пример описывает форму данных. Механизм подписки предоставляет выбранная lib. [Task](../tasks/README.md) обновляет `ids` одним присваиванием.

[Все уровни доступа](../README.md) · [Проверка](../../scripts/storages/README.md)
