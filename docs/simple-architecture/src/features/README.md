# src/features

Feature объединяет код одной функции продукта. Обязателен только [index.ts](feature-name/index.md) с публичными экспортами. У feature может быть несколько UI-входов или только функции и данные.

```text
src/features/alerts/
  index.ts
  components/
    alerts/
      index.tsx
      logic/presenter.ts
    link/index.tsx
  tasks/add-alert.ts
  storages/queue.ts
  utils/format-message.ts
```

## Может импортировать

1. Внутри feature файлы обращаются друг к другу напрямую с учётом роли. Например, `tasks/add-alert.ts` использует `../storages/queue`.
2. Общие ресурсы приложения и публичный API других features доступны по алиасу. Ограничения View, presenter, task, storage и util сохраняются.

## Кто использует

| Потребитель | Что доступно через `~/features/alerts` |
| --- | --- |
| App, View | Публичные components, например `Alerts` и `Link` |
| Presenter | Опубликованные tasks, utils и подписки на storages |
| Другие features | Только экспорты, допустимые для роли вызывающего файла |

У feature внутри module путь включает имя module, например `~/modules/account/features/phone-verification`.

## Запрещено

1. Импортировать внутренние файлы извне, включая `~/features/alerts/tasks/add-alert` и `~/features/alerts/components/alerts`.
2. Подключать собственный публичный index из внутренних файлов feature. Такой импорт может создать цикл.
3. Зависеть от конкретного route или App.

[Публичный API](feature-name/index.md) · [Components](feature-name/components/README.md) · [Tasks](feature-name/tasks/README.md) · [Storages](feature-name/storages/README.md) · [Utils](feature-name/utils/README.md)
