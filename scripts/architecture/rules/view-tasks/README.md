# view-tasks

## Назначение

View (`index.tsx`) не должен импортировать tasks. Tasks вызываются только из
презентера или через разрешённые app-слои.

## Правило

Запрещён любой импорт, specifier которого содержит сегмент `tasks`:

- `./tasks/foo`
- `./logic/tasks/foo`
- `../tasks/foo`
- `~/routes/x/tasks/foo`
- `~/routes/x/logic/tasks/foo`

Проверка не разрешает модуль и не требует существования файла: важно само имя
импортируемого пути.

## Алгоритм

1. Берёт файлы из `getSourceFiles(root, startPath)` (по умолчанию `src/routes`).
2. Оставляет только файлы с именем `index.tsx` (View).
3. Парсит файл и получает все ссылки на модули (`getModuleReferences`).
4. Для каждой ссылки проверяет specifier регулярным выражением:

   ```
   /(?:^|\/)(?:logic\/)?tasks(?:\/|$)/
   ```
5. При совпадении добавляет диагностику с номером строки ссылки:
   `Task можно вызывать только из презентера, не из View.`

`getModuleReferences` покрывает static import/export, re-export, `require(...)`,
динамический `import(...)` и `import()` expression.

## Примеры

Допустимо:

```tsx
// View
import { usePresenter } from "./logic/usePresenter";
```

Нарушение:

```tsx
import { searchShows } from "./logic/tasks/search-shows";
const applyFilters = () => import("./tasks/apply-filters");
```

## Используемые общие функции

- `getSourceFiles`, `parseSourceFile`, `getModuleReferences`, `getLine`, `relativePath`, `runCheck`.

## Запуск

```bash
node scripts/architecture/rules/view-tasks/view-tasks.js
```

В общем прогоне: `npm run lint:arch:view-tasks`.
