# src

В примерах `~` указывает на `src/`. Имена `page-name`, `sub-component` и `feature-name` обозначают произвольные имена папок. Например, `routes/catalog/search-bar/` соответствует `routes/page-name/sub-component/`.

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
