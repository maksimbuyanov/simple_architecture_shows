# src/routes

Папка экранов приложения. Один route занимает одну папку с публичным `index.tsx`. Параметры URL и выбор route описаны в [app/router](../app/router.md).

## Может импортировать

1. Каждый route использует собственное дерево components и ресурсы из `src/` по [правилам своего слоя](page-name/README.md).

## Кто использует

1. App импортирует route по алиасу и имени папки.
2. Внутри flow шаги подключает только публичный `index.ts` этого flow.

## Запрещено

1. Импорты между разными routes на любой глубине, включая типы и tasks.
2. Импорт внутренних файлов route из app, feature или общего component.
3. Папка `src/pages/`, даже если в проекте уже есть `src/routes/`. При миграции перенесите её содержимое в `src/routes/` и обновите импорты.

## Пример

В `app/router.ts` допустим `import { Catalog } from "~/routes/catalog"`. В `routes/favorites/index.tsx` этот же импорт запрещён. Общий UI карточки можно экспортировать через `~/features/shows`.

[Route](page-name/README.md) · [Проверка](../../scripts/README.md)
