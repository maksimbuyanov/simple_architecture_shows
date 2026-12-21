# src/features/feature-name/index.ts

Единственная публичная точка входа feature. Содержит именованные реэкспорты. Каждый файл остаётся внутренним, пока feature явно не опубликует нужные функции, типы или UI.

## Может импортировать

Собственные [components](components/README.md), [tasks](tasks/README.md), [storages](storages/README.md) и [utils](utils/README.md) для реэкспорта по относительным путям.

## Кто использует

Все внешние потребители импортируют feature по имени папки. Право использовать конкретный экспорт определяется ролью потребителя.

## Запрещено

1. Выполнять бизнес-действия, оформлять подписки или размещать JSX в публичном index.
2. Обходить публичный API через прямой импорт из подпапки.
3. Публиковать приватные файлы `logic/` вложенного component.

## Пример

```ts
// src/features/alerts/index.ts
export { addAlert } from "./tasks/add-alert"
export { Alerts } from "./components/alerts"
export { Link } from "./components/link"
export { useAlerts } from "./storages/queue"
```

В App или View доступен UI.

```tsx
import { Alerts, Link } from "~/features/alerts"
```

В presenter доступны действие и подписка.

```ts
import { addAlert, useAlerts } from "~/features/alerts"
```

В этом примере наружу доступен `useAlerts`. Сам объект очереди и `utils/format-message.ts` остаются внутри feature.

[Структура feature](../README.md)
