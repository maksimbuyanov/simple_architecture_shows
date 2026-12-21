# utils · Утилиты

Запрещает общее имя utils.ts. Ограничивает зависимости глобальных и приватных утилит. Учитывает импорты типов и общие хуки рядом с View.

- Допустимо — `utils/format.ts → ~/utils/round`.
- Нарушение — `utils/format.ts → ~/storages/cart`.

[Описание слоя](../../src/utils/README.md) · [Код](check.js) · [Тесты](check.test.js) · [Запуск](../README.md)
