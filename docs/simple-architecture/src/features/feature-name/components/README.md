# src/features/feature-name/components

UI одной feature. Каждый component находится в отдельной папке со своим `index.tsx`. В этой папке могут одновременно лежать публичные и внутренние components.

## Может импортировать

1. View подключает собственный presenter, дочерний UI, публичные UI-входы других features и UI Kit.
2. Presenter использует доступные tasks, storages и utils этой feature напрямую.

## Кто использует

Внутри feature доступен вход папки component. Внешним потребителям доступны только именованные экспорты [index.ts feature](../index.md).

## Запрещено

Импортировать приватную logic соседа или обращаться из другого route к `~/features/alerts/components/link`.

## Пример

`features/alerts/index.ts` публикует `export { Link } from "./components/link"`. Внешний View подключает `import { Link } from "~/features/alerts"`.

[Структура одного component](first-component/README.md)
