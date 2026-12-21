# src/features/feature-name/utils

Вспомогательные функции одной feature. Папка расположена рядом с `index.ts` feature. Исключение для hooks в [utils рядом с View](../../../routes/page-name/utils/README.md) здесь не применяется.

## Может импортировать

Другие utils этой feature или приложения, типы, константы и публичные API libs.

## Кто использует

Tasks, presenter, storages и другие utils своей feature. Для внешнего использования функция должна присутствовать в [index.ts](../index.md).

## Запрещено

Импорт tasks и storages, изменение состояния или показ UI.

## Пример

`utils/format-message.ts` принимает текст и возвращает строку без пробелов по краям. В `tasks/add-alert.ts` функция доступна через `../utils/format-message`. Без реэкспорта она остаётся внутренней.

[Правила utils](../../../utils/README.md)
