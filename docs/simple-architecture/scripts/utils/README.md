# utils

В `src/utils/` и `logic/utils/` закрыт прямой доступ к tasks и storages. Общие hooks в `utils/` рядом с `index.tsx` могут использовать оба слоя. Имя `utils.ts` запрещено.

Исключение для hooks определяется по имени use-search, useSearch или use_search у файла либо папки в utils владельца View. Если приватную logic/utils импортирует только одна task, проверка предлагает перенести функцию к этой task. Проверяются имена экспортируемых функций и типовые побочные эффекты.

## Нарушение

`src/utils/format-title.ts` импортирует `~/storages/show`.

## Исправление

Передать название аргументом `formatTitle(title)` из presenter.

[Правила](../../src/utils/README.md) · [Код](check.js) · [Тесты](check.test.js) · [Запуск](../README.md)
