# src/app/router.ts

Таблица маршрутов и правила выбора route. Обычно находится в `app/router.ts`.

## Может импортировать

1. Публичные входы routes, flows и libs навигации.
2. Routes из modules по пути `~/modules/account/routes/login`.

## Кто использует

1. App и его локальные providers.

## Запрещено

1. Импорт внутренних UI и logic отдельных routes, а также шагов flow в обход его API.
2. Запуск tasks и работа со storages.

## Пример

```ts
import { Catalog } from "~/routes/catalog"
import { Favorites } from "~/routes/favorites"

export const routes = [
  { path: "/", component: Catalog },
  { path: "/favorites", component: Favorites },
]
```

[App](README.md) · [Router по устройствам](../../addons/byDevice/src/app/README.md)
