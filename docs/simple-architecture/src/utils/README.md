# src/utils

Вспомогательные функции без самостоятельного бизнес-действия. Область видимости — всё приложение.

## Зачем выделять утилиту

Главная цель — [читаемость в месте вызова](../README.md#читаемость-важнее-dry). Даже короткое преобразование с одним вызовом стоит вынести, если имя объясняет его смысл. Помощник одной task остаётся [рядом с ней](../tasks/task-name/README.md), а помощник одного presenter — в его [logic/utils](../routes/page-name/logic/utils/README.md).

По умолчанию одна экспортируемая функция занимает один файл, например `formatDate` в `format-date.ts`. Несколько функций допустимы в одном файле, если у них общая ответственность. Например, `parseDateRange` и `formatDateRange` описывают один формат диапазона дат. Назовите такой файл `date-range.ts`, чтобы его имя охватывало обе операции.

## Может импортировать

1. Другие `src/utils`, типы, константы, значения по умолчанию и публичный API libs.

## Кто использует

1. Presenter, tasks, storages, общие hooks и другие utils. Например, `~/utils/format-date` доступна из разных routes.

## Запрещено

1. Зависимость от конкретного route, feature, module, flow или их локальных ресурсов.
2. Прямые импорты tasks и storages. Нужные данные передаются аргументами.
3. Запись в storage, уведомления и общий файл `utils.ts`.

## Пример

```ts
// src/utils/format-date.ts
export function formatDate(date: Date, locale: string) {
  return new Intl.DateTimeFormat(locale).format(date)
}
```

Locale передаёт вызывающий код. Подписку, общую для нескольких routes, размещают в [src/logic](../logic/README.md).

[Все уровни доступа](../README.md) · [Проверка](../../scripts/utils/README.md)
