# src

В примерах `~` указывает на `src/`. Имена `page-name`, `sub-component` и `feature-name` обозначают произвольные имена папок. Например, `routes/catalog/search-bar/` соответствует `routes/page-name/sub-component/`.

## Читаемость важнее DRY

Сначала прочитайте код со стороны вызывающего. В [presenter](routes/page-name/logic/presenter.md) по вызову `searchShows(query)` понятно, что произойдёт при поиске. В [task](tasks/README.md) видны шаги поиска и момент обновления результатов. Чтобы разобраться в обработке пробелов, достаточно открыть [одну утилиту](tasks/task-name/README.md).

**Когда оставить повторение.** Допустим, у поискового запроса и у заголовка подборки нужно убрать пробелы по краям. Два локальных вызова `trim()` можно менять независимо. Позже для поиска понадобится заменять несколько пробелов подряд одним, а в заголовке их нужно сохранить. Вызовы `normalizeQuery(query)` и `formatTitle(title)` объясняют это различие лучше, чем `normalizeText(value, true)` и `normalizeText(value, false)`.

**Когда объединить.** Если поиск по кнопке и по Enter должен одинаково обрабатывать запрос, пусть оба обработчика вызывают одну `searchShows(query)`. Изменение правила поиска тогда попадёт в оба сценария. Помощник по обработке строки может остаться приватным для этой task.

### Что проверить на ревью

1. Можно ли назвать действие и его основные шаги, не открывая каждую вызываемую функцию?
2. Что станет понятнее, если дать вычислению имя? Если для понимания имени приходится сразу открывать реализацию, пересмотрите имя или оставьте простое выражение на месте.
3. Должно ли изменение одного правила затронуть все места вызова? Если нет, проверьте, будет ли проще читать и менять две локальные реализации.

[Что проверяет линтер и что остаётся на ревью](../scripts/coverage.md)

## Структура

```text
src/
  main.tsx
  app/
  libs/
  routes/
    page-name/
      index.tsx
      types.ts
      styles.css
      logic/
        presenter.ts
        tasks/
        utils/
        storages/
      tasks/
      utils/
      storages/
      sub-component/
      components/
  features/
    feature-name/
      index.ts
      components/
        first-component/index.tsx
      tasks/
      utils/
      storages/
  tasks/
  utils/
  storages/
  logic/
```

Для экранов используется только `src/routes/`. Папка `src/pages/` запрещена. Корневая [src/components](components/README.md) допустима на время миграции. В целевой структуре она пуста или отсутствует.

У каждого component своя папка с `index.tsx`. Вложенность произвольная. Остальные файлы и папки добавляются по необходимости. В [схеме](../structure.ts) ключ `"search-bar/"` обозначает прямой дочерний component, `?` отмечает необязательное поле.

[Main](main.ts.md) · [App](app/README.md) · [Libs](libs/README.md) · [Routes](routes/README.md) · [Features](features/README.md) · [Logic](logic/README.md)

## Область видимости

| Ресурс | Всё приложение | Владелец и его потомки | Только внутри logic владельца |
| --- | --- | --- | --- |
| tasks | [src/tasks](tasks/README.md) | [tasks](routes/page-name/tasks/README.md) | [logic/tasks](routes/page-name/logic/tasks/README.md) |
| utils | [src/utils](utils/README.md) | [utils](routes/page-name/utils/README.md) | [logic/utils](routes/page-name/logic/utils/README.md) |
| storages | [src/storages](storages/README.md) | [storages](routes/page-name/storages/README.md) | [logic/storages](routes/page-name/logic/storages/README.md) |
| UI | [UI Kit](libs/ui-kit/README.md) и [публичные components features](features/feature-name/components/README.md) | [components](routes/page-name/components/README.md) | UI в logic запрещён |

Область видимости определяет, **где** доступен файл. Роль потребителя определяет, **что** разрешено импортировать. Например, `routes/catalog/tasks/search-shows.ts` доступен обоим presenter в `catalog/` и `catalog/search-bar/`. Оба `index.tsx` получают `onSearch` от своих presenter.

[Прямой дочерний component](routes/page-name/sub-component/README.md) лежит рядом с `index.tsx` владельца. В `components/` размещают UI, который используют ниже по дереву.

## Пути и имена

- Внутри своего уровня — `./logic/presenter`, `../tasks/search-shows`. Для ресурсов предка и других слоёв — `~/routes/catalog/tasks/search-shows`, `~/libs/shows-api`.
- Публичный вход папки — `index.tsx` для UI и `index.ts` для feature, lib, flow и составной task. В импорте опускаются `index` и расширение исходника.
- По умолчанию имена файлов и папок пишутся в `kebab-case`. Лимит исходника — 120 строк. Тест функции можно положить рядом с ней в `search-shows.test.ts`.

[Слои](../README.md) · [Route](routes/page-name/README.md) · [Modules](modules/README.md) · [Flows](flows/README.md) · [Настройки импортов](../scripts/imports/README.md)
