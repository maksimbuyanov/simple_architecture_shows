# src/logic

Общие hooks и функции координации для независимых веток. Папка не принадлежит конкретному `index.tsx`.

## Может импортировать

1. Общие tasks, storages, utils, другие hooks, публичные libs и разрешённые UI-пакеты.

## Кто использует

1. Presenter в routes, components и features. Другие общие hooks могут использовать этот API.

## Запрещено

1. Импорт View, локальных ресурсов конкретной ветки или App.
2. Вызов hook из task. Для одного бизнес-действия предназначен [src/tasks](../tasks/README.md).

## Пример

```ts
// src/logic/use-current-user.ts
import { useUser } from "~/storages/user"

export function useCurrentUser() {
  const { user } = useUser()
  return { name: user?.name, signedIn: Boolean(user) }
}
```

[Приватная logic](../routes/page-name/logic/README.md) · [Проверка](../../scripts/logic/README.md)
