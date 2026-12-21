# app · Композиция

Ищет прямой доступ app к задачам, сторам и main, а также обратные импорты app и main из нижних слоёв.

- Допустимо — `app/router.ts → ~/pages/search`.
- Нарушение — `app/router.ts → ~/tasks/load`.

[Описание слоя](../../src/app/README.md) · [Код](check.js) · [Тесты](check.test.js) · [Запуск](../README.md)
