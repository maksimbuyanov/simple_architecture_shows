# tasks · Бизнес-действия

Ищет JSX-файлы, throw, зависимости от представлений, презентеров, UI-пакетов и обход входа составной задачи. Любой явный throw отмечается, даже внутри try. Смысл действия проверяет человек.

- Допустимо — `logic/presenter.ts → ./tasks/save`.
- Нарушение — `logic/presenter.ts → ./tasks/save/prepare`.

[Описание слоя](../../src/tasks/README.md) · [Код](check.js) · [Тесты](check.test.js) · [Запуск](../README.md)
