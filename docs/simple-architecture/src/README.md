# Как читать дерево src

[Обзор](../README.md) · [Типы](../structure.ts) · [Проверки](../scripts/README.md)

Пример приложения с каталогом и избранным

```text
src/
  main.tsx
  app/
    index.tsx
    router.tsx
    global.css
  pages/
    catalog/
      index.tsx
      logic/presenter.ts
      search-bar/index.tsx
      results/index.tsx
      tasks/search-items.ts
      storages/filters.ts
    favorites/index.tsx
  components/item-card/index.tsx
  features/alerts/index.tsx
  logic/restore-session.ts
  tasks/sign-out.ts
  storages/user.ts
  utils/format-price.ts
  libs/
    api/index.ts
    ui-kit/index.ts
```

В [схеме](../structure.ts) `File` задаёт имя файла, `Folders<T>` сопоставляет имена каталогов с их содержимым. Ключ `"search-bar/"` обозначает прямого ребёнка на одном уровне с `index.tsx`. Суффикс отличает произвольные имена от полей схемы. `Scope` объединяет страницы, фичи и общие ресурсы. Названия файлов в типах иллюстрируют один профиль. Параметры CLI задаются [отдельно](../scripts/README.md).

## Как выбрать владельца

1. Только презентер строки поиска вызывает действие. Разместите его в `search-bar/logic/tasks/`.
2. Выдача тоже запускает поиск. Общая папка для двух веток теперь `catalog/tasks/`.
3. Карточку результата начали показывать в избранном. Вынесите её в [общие компоненты](components/README.md). Фильтры оставьте в каталоге.

У [страницы](pages/README.md), [компонента](pages/component/README.md) и [фичи](features/README.md) есть собственный вход. Доступ к приватной [logic](pages/component/logic/README.md) остаётся внутри уровня. [Задачи](tasks/README.md), [хранилища](storages/README.md) и [утилиты](utils/README.md) рядом с входом доступны владельцу и его потомкам. В корне эти же каталоги содержат ресурсы всего приложения.

## Что проверить перед переносом

Найдите все места использования, включая подписки и очистку состояния. Проверьте длительность жизни данных. Если поиск относится к конкретному экрану, хранение фильтров в глобальном состоянии потребует отдельной очистки при выходе. Проверьте, сможет ли код остаться без ссылки на исходную страницу.
