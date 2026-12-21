# logic

Проверяются имя файла presenter, расположение и доступ к приватной logic. Presenter не импортирует View. Для возвращаемых обработчиков проверяются префиксы `on` и `handle`.

Проверяется экспорт функции presenter или usePresenter, префиксы видимых обработчиков и запись в импортированные storages. Для UI распознаются loading, isLoading, pending, busy и типовые строковые статусы. Назначение полей остаётся [предметом ревью](../coverage.md).

## Нарушение

В `logic/usePresenter.ts` hook возвращает callback `save`.

## Исправление

Файл `logic/presenter.ts` экспортирует `usePresenter`, callback называется `onSave`.

[Правила](../../src/routes/page-name/logic/presenter.md) · [Код](check.js) · [Тесты](check.test.js) · [Запуск](../README.md)
