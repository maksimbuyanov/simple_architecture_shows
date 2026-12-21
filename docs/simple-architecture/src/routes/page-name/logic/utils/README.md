# src/routes/page-name/logic/utils

Вспомогательные функции без самостоятельного бизнес-действия. Область видимости — только `logic/` одного component, включая его приватные tasks. Имя файла описывает функцию. Повторное использование необязательно.

## Может импортировать

1. Приватные utils этой logic, обычные utils своего уровня, предков и приложения.
2. Типы, константы, значения по умолчанию и публичный API libs.

## Кто использует

1. Presenter и приватные tasks, storages и utils внутри этой logic.

## Запрещено

1. Доступ к этой папке со стороны View, файлов вне `logic/` или дочернего component.
2. Прямые импорты tasks и storages. Нужные данные передаются аргументами.
3. Запись в storage, уведомления и общий файл `utils.ts`.

## Пример

```ts
// routes/catalog/logic/utils/normalize-query.ts
export function normalizeQuery(input: string) {
  return input.trim().replace(/\s+/g, " ")
}
```

Presenter импортирует `./utils/normalize-query`. Если функцию использует только одна task, она лежит в [папке этой task](../../../../tasks/task-name/README.md).

[Все уровни доступа](../../../../README.md) · [Проверка](../../../../../scripts/utils/README.md)
