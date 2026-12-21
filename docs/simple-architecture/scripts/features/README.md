# features

Обязателен публичный вход feature `index.ts`. Собственные components лежат в `components/имя/index.tsx`. Внешний импорт проходит по алиасу до её папки, в том числе внутри modules.

В index разрешены именованные реэкспорты из своих ресурсов и входов верхних components. Проверка сопоставляет имя импорта с источником реэкспорта, включая переименование. View и App получают UI, presenter получает tasks, utils и hooks storages. Непрозрачный импорт всего API запрещён.

## Нарушение

`app/index.tsx` импортирует `~/features/alerts/components/list`.

## Исправление

Экспортировать UI из `features/alerts/index.ts` и подключить `~/features/alerts`.

[Правила](../../src/features/README.md) · [Код](check.js) · [Тесты](check.test.js) · [Запуск](../README.md)
