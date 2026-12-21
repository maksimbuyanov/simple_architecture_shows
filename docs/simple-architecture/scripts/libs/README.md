# libs · Границы библиотек

Проверяет размещение ui-kit в libs, публичный вход, относительные пути к конкретным внутренним файлам и изоляцию от продукта. Запрещает в core зависимости от своих adapters и пакетов uiImports.

- Допустимо — `libs/geo/index.ts → ./core/read`.
- Нарушение — `libs/geo/core/read.ts → ../adapters/map`.

[Описание слоя](../../src/libs/README.md) · [Код](check.js) · [Тесты](check.test.js) · [Запуск](../README.md)
