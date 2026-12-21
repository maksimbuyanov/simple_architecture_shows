# Simple Architecture

Справочник по структуре приложения на JavaScript и TypeScript. [Дерево src](src/README.md) повторяет имена папок в проекте. [structure.ts](structure.ts) описывает их состав и содержит ссылки на правила доступа.

## Читаемость важнее DRY

Код читают гораздо чаще, чем пишут. Старайтесь, чтобы по месту вызова было понятно, что происходит. Имя task называет действие, а утилита скрывает детали отдельного шага, даже если у неё один вызов.

Если общая функция заставляет читателя разбирать флаги и условия чужого сценария, оставьте небольшое повторение рядом с каждым владельцем. [Как выбрать между локальным и общим кодом](src/README.md#читаемость-важнее-dry) · [Пример одной task](src/tasks/task-name/README.md)

## Слои

| Путь | Ответственность |
| --- | --- |
| [main.ts](src/main.ts.md) | Настройка libs и запуск App |
| [app/](src/app/README.md) | Providers, router и композиция приложения |
| [routes/](src/routes/README.md) | Экраны с собственным маршрутом. Папка `src/pages/` запрещена |
| [components/](src/components/README.md) | Временная папка на время миграции. В целевой структуре пуста или отсутствует |
| [features/](src/features/README.md) | Публичный `index.ts` каждой feature реэкспортирует доступные извне components, tasks, storages и utils |
| [logic/](src/logic/README.md) | Общие hooks и подписки |
| [tasks/](src/tasks/README.md) | Бизнес-действия |
| [storages/](src/storages/README.md) | Состояние и подписки на его изменения |
| [utils/](src/utils/README.md) | Вспомогательные функции |
| [libs/](src/libs/README.md) | Внешние API, SDK, платформенные функции и UI Kit |

## Границы доступа

- [Component](src/routes/page-name/index.md) отвечает за разметку. [Presenter](src/routes/page-name/logic/presenter.md) читает состояние, вызывает tasks и передаёт в UI данные и callbacks.
- Код размещается у ближайшего общего владельца. Чем выше папка в дереве, тем больше у неё потенциальных потребителей. [Доступ на трёх уровнях](src/README.md).
- [Feature](src/features/feature-name/index.md) публикует только выбранные части. Например, View импортирует `Alerts`, а presenter — `addAlert` из `~/features/alerts`.
- Внешний импорт проходит через публичный вход. Доступ к component не даёт доступа к его `logic/`, `types.ts` или вложенным components.
- [Modules, flows и byDevice](addons/README.md) опциональны. Каждое расширение сохраняет ограничения базовых слоёв.

## Проверка

`node docs/simple-architecture/scripts/check.js` проверяет весь проект из его корня. Проверки видят структуру и статические связи. Смысл бизнес-действия и выбор владельца требуют ревью.

[Настройки и запуск](scripts/README.md) · [Сборка плагина](scripts/plugin/README.md)
