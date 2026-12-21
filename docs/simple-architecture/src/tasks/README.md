# src/tasks

Task выполняет одно бизнес-действие. Имя функции начинается с глагола, имя файла соответствует функции в `kebab-case`. Область видимости — всё приложение.

Во всех ветках приложения выделяйте task, чтобы из presenter было видно намерение пользователя. Например, `addFavorite(id)` объясняет, что делает обработчик кнопки. В самой task оставьте видимыми порядок действий, условия успеха и изменения данных. Детали преобразований можно [вынести рядом с task](task-name/README.md) уже при первом использовании.

## Может импортировать

1. Общие `~/tasks/…`, `~/utils/…` и `~/storages/…`.
2. Публичный API libs, типы и константы. Одна task может вызвать несколько других в рамках одного действия.

## Кто использует

1. Presenter, общие hooks в `src/logic` и другие tasks из разных routes, features, flows и modules.

## Запрещено

1. Зависимость от конкретного route, feature, module, flow или их локальных ресурсов.
2. Импорты UI, hooks и presenter. Навигация, уведомления и управление индикатором загрузки.
3. Явный `throw`. Результат с ошибкой возвращается вызывающему коду.

## Пример

```ts
// src/tasks/add-favorite.ts
import { saveFavorite } from "~/libs/shows-api"
import { favorites } from "~/storages/favorites"

export async function addFavorite(id: number) {
  const result = await saveFavorite(id)
  if (result.ok) favorites.ids = [...favorites.ids, id]
  return result
}
```

Публичный импорт — `~/tasks/add-favorite`. Для task из нескольких файлов применяется [папка с index.ts](task-name/README.md).

[Все уровни доступа](../README.md) · [Проверка](../../scripts/tasks/README.md)
