# flows · Сценарии

Требует публичный вход и минимум две папки шагов в routes. Проверяет состав сценария и запрещает подключение его внутренностей извне.

- Допустимо — `app/router.ts → ~/flows/checkout`.
- Нарушение — `app/router.ts → ~/flows/checkout/routes/pay`.

[Описание слоя](../src/flows/README.md) · [Код](check.js) · [Тесты](check.test.js) · [Запуск](../../../scripts/README.md)
