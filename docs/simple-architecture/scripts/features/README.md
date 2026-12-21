# features · Публичная граница фичи

Проверяет вход каждой фичи и доступ извне по алиасу без вложенного пути. Применяется и к фичам включённых модулей.

- Допустимо — `app/index.tsx → ~/features/alerts`.
- Нарушение — `app/index.tsx → ~/features/alerts/tasks/add`.

[Описание слоя](../../src/features/README.md) · [Код](check.js) · [Тесты](check.test.js) · [Запуск](../README.md)
