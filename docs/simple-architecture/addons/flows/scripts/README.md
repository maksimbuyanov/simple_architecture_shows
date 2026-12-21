# flows

Проверяются наличие `index.ts` и минимум двух шагов в `routes/`, состав flow и доступ к его файлам извне.

Каждый шаг должен быть подключён как значение через папку из index flow. Index не публикует внутренние ресурсы. Снаружи весь flow подключает только router.

## Нарушение

App импортирует `~/flows/verify-email/routes/confirm`.

## Исправление

Шаги подключить в `flows/verify-email/index.ts`. В App импортировать `~/flows/verify-email`.

[Правила](../../../src/flows/README.md) · [Код](check.js) · [Тесты](check.test.js) · [Запуск](../../../scripts/README.md)
