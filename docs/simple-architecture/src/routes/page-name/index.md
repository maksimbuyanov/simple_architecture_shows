# src/routes/page-name/index.tsx

Публичный вход component. Содержит разметку, передаёт props в `presenter` или `usePresenter` и отображает полученные данные. Допустимы условный рендер и `map` по готовому списку.

## Может импортировать

1. Свой [presenter](logic/presenter.md), [типы props](types.md) и [стили](styles.md).
2. Прямые дочерние components через `./search-bar` и общие для ветки через `./components/genre-select`.
3. Вложенный component может подключать общие components предков через `~/routes/catalog/components/genre-select`.
4. Публичные components из features через `~/features/alerts`.
5. [UI Kit](../../libs/ui-kit/README.md) через `~/libs/ui-kit` или `~/libs/ui-kit/button`.

## Кто использует

1. App для корневого route или `index.ts` его flow.
2. Родитель для [прямого дочернего component](sub-component/README.md). Файлы из [components/](components/README.md) также используют потомки владельца.
3. Другие ветки, если component опубликован через `features/feature-name/index.ts`.

## Запрещено

1. Прямой импорт tasks, storages, utils, чужого presenter и других libs.
2. Подписки, вычисления и создание обработчиков в View. Вызовы hooks остаются в presenter.
3. Доступ к другим routes и внутренним файлам чужих components.

## Пример

```tsx
import { Button } from "~/libs/ui-kit"

import { usePresenter } from "./logic/presenter"
import type { Props } from "./types"

export function Catalog(props: Props) {
  const { title, onSearch } = usePresenter(props)
  return <Button onClick={onSearch}>{title}</Button>
}
```

[Состав папки](README.md) · [Проверка](../../../scripts/components/README.md)
