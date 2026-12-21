# modules · Доменные границы

Запрещает общий index модуля, посторонние слои и доступ извне к задачам, сторам и утилитам домена. Вложенные фичи и страницы проверяет базовый набор.

- Допустимо — `modules/chat/routes/list/index.tsx → ~/modules/users/components/avatar`.
- Нарушение — `modules/chat/routes/list/index.tsx → ~/modules/users/tasks/load`.

[Описание слоя](../src/modules/README.md) · [Код](check.js) · [Тесты](check.test.js) · [Запуск](../../../scripts/README.md)
