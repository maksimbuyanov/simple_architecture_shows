# naming

Формат имени проверяется отдельно для папок и файлов без расширения. По умолчанию используется `kebab-case`. Лимит исходника составляет 120 строк.

Для CSS Modules суффикс .module.css не входит в проверяемое имя. [Примеры настройки](../configuration.md).

## Нарушение

`tasks/saveFilters.ts`

## Исправление

`tasks/save-filters.ts`. Имя функции остаётся `saveFilters`.

[Правила](../../src/README.md) · [Код](check.js) · [Тесты](check.test.js) · [Запуск](../README.md)
