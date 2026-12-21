# src/libs/ui-kit

UI Kit содержит базовые UI-примитивы. Располагается в `libs/ui-kit/` независимо от того, поставляется ли он пакетом или хранится в проекте.

## Может импортировать

1. UI-фреймворк, внешние пакеты, другие libs и свои файлы по правилам lib.

## Кто использует

1. View, App, features и другие UI-потребители через `~/libs/ui-kit` или по имени UI-примитива, например `~/libs/ui-kit/button`.

## Запрещено

1. Зависимость от бизнес-данных, routes, tasks и storages приложения.
2. Доступ к внутренней реализации UI-примитива, например `~/libs/ui-kit/button/logic/presenter`.

## Пример

Оба импорта разрешены без настройки `libraryExports`. Выберите один из них.

```tsx
import { Button } from "~/libs/ui-kit"
```

```tsx
import { Button } from "~/libs/ui-kit/button"
```

Для поддержки обоих путей `button/index.tsx` экспортирует `Button`, а `ui-kit/index.ts` реэкспортирует его из `./button`. Кнопка с бизнес-логикой принадлежит route или [feature](../../features/README.md).

[Lib](../README.md) · [Настройки](../../../scripts/libs/README.md)
