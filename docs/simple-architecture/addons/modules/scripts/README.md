# modules

Проверяются состав module, отсутствие общего index и доступ к внутренним tasks, utils и storages извне.

## Нарушение

`modules/payment/` импортирует `~/modules/account/tasks/send-code`.

## Исправление

Общую task вынести в `src/tasks/send-code.ts`. Для готового UI подтверждения доступен `~/modules/account/features/phone-verification`.

[Правила](../../../src/modules/README.md) · [Код](check.js) · [Тесты](check.test.js) · [Запуск](../../../scripts/README.md)
