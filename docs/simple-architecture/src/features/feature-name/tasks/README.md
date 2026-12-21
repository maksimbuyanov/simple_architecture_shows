# src/features/feature-name/tasks

Одно бизнес-действие на файл или [папку](../../../tasks/task-name/README.md). Владелец — feature. Действие может использоваться без отображения её UI.

## Может импортировать

Другие tasks, storages и utils feature, общие ресурсы приложения и публичные API libs в пределах [правил task](../../../tasks/README.md).

## Кто использует

Presenter и другие tasks внутри feature. Для внешнего presenter нужен [реэкспорт](../index.md) из `feature-name/index.ts`.

## Запрещено

Импорт View, presenter или hooks. Внешний импорт из `~/features/alerts/tasks` или отдельного файла task.

## Пример

```ts
// src/features/alerts/tasks/add-alert.ts
import { queue } from "../storages/queue"
import { formatMessage } from "../utils/format-message"

export function addAlert(message: string) {
  queue.items = [...queue.items, formatMessage(message)]
}
```

После реэкспорта внешний presenter получает `addAlert` через `~/features/alerts`.
