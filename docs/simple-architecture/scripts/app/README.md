# app

App отвечает за композицию UI. Проверяются прямые зависимости от main, tasks и storages, а также обратные импорты App.

App подключает глобальные стили и router или обе его версии. Маршруты и flows подключает только router. App может подключать UI фич, providers и библиотеки. В provider и router проверяются зависимости от других слоёв. Обратный импорт App разрешён только из main через папку.

## Нарушение

`app/router.ts` импортирует `~/tasks/search-shows`.

## Исправление

В router подключить `~/routes/catalog`. Task вызывает presenter этого route.

[Правила](../../src/app/README.md) · [Код](check.js) · [Тесты](check.test.js) · [Запуск](../README.md)
