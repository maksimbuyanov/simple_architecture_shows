# src/components

Временная папка для миграции существующего UI. **В целевой структуре `src/components/` пуста или отсутствует.** Ограничение относится только к корню приложения. Вложенные папки `components/` у routes, features, flows и modules сохраняются.

## Может импортировать

1. Собственные файлы по [правилам View](../routes/page-name/index.md) и [presenter](../routes/page-name/logic/presenter.md).
2. Публичные API features, UI Kit и общие ресурсы приложения в пределах роли файла.

## Кто использует

Существующие потребители через `~/components/component-name` до переноса. Новые components сразу размещаются у владельца.

## Запрещено

1. Добавлять в эту папку новый общий UI.
2. Импортировать внутренние файлы соседних components или конкретного route.

## Выбор места при миграции

| Назначение | Целевой путь |
| --- | --- |
| UI нужен только родителю | [routes/catalog/show-card/](../routes/page-name/sub-component/README.md) |
| UI используют потомки одного владельца | [routes/catalog/components/show-card/](../routes/page-name/components/README.md) |
| UI одной feature нужен разным routes | [features/shows/components/show-card/](../features/feature-name/components/README.md) с экспортом из `features/shows/index.ts` |
| Базовый UI-примитив | [libs/ui-kit/button/](../libs/ui-kit/README.md) |

После переноса `show-card` в feature замените `import { ShowCard } from "~/components/show-card"` на `import { ShowCard } from "~/features/shows"`.
