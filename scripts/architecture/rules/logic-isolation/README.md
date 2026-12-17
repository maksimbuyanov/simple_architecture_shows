# logic-isolation

## Назначение

`logic/` компонента — его приватное пространство. Импортировать файлы оттуда
может только `Component/index.tsx`, и только относительным путём. Импорты
внутри того же `logic/` не ограничиваются новыми правилами.

Это правило не требует `logic/index.ts` и не реэкспортирует логику через
`index.ts`. Речь именно о файле компонента `Component/index.tsx`.

## Область и определения

- Проверяется весь `src` (по умолчанию `startPath = "src"`), включая тестовые
  файлы.
- **Logic-владелец** — ближайшая вверх папка с именем `logic`, у которой в
  родительской папке есть `index.tsx` (имя настраивается). Если родитель
  `index.tsx` не имеет, это не component logic (например, общий `src/logic`),
  и цель не проверяется.
- **Локальный specifier** — `.`, `..`, `./...`, `../...`, `~`, `~/...`.
- Относительный specifier — `.`, `..`, `./...`, `../...`.
- `~` → `<root>/src`; `~/x` → `<root>/src/x`; относительный — от папки файла.
  Перед разрешением из specifier убираются `?`/`#`-хвосты.

## Разрешено

1. Импорт из того же `logic/` (любой файл внутри его директории, включая
   `logic/tasks`, `logic/__test__` и т.д.) — этим правилом не проверяется.
2. Импорт собственного `logic/` из `Component/index.tsx` **относительным путём**:

```ts
// src/pages/demo/index.tsx
import { usePresenter } from "./logic/usePresenter";
```

## Запрещено

1. Импорт logic из других слоёв самого компонента:

```ts
// src/pages/demo/tasks/save.ts
import { usePresenter } from "../logic/usePresenter";

// src/pages/demo/components/child/index.tsx
import { usePresenter } from "../../logic/usePresenter";
```

2. Импорт logic одного компонента из logic другого компонента:

```ts
// src/pages/demo/components/child/logic/helper.ts
import { usePresenter } from "~/pages/demo/logic/usePresenter";
```

3. Импорт logic из index компонента через алиас (нужен относительный путь):

```ts
// src/pages/demo/index.tsx
import { usePresenter } from "~/pages/demo/logic/usePresenter";
```

4. Импорт logic из файла вне компонента:

```ts
// src/app/App.tsx
import { usePresenter } from "~/pages/demo/logic/usePresenter";
```

## Алгоритм

1. Берёт файлы из `getSourceFiles(root, startPath)`; учитываются расширения
   `.ts .tsx .js .jsx`.
2. Парсит файл и получает все ссылки на модули
   (`getModuleReferences`).
3. Для каждой ссылки:
   - если specifier не локальный — пропустить;
   - разрешить `target`;
   - найти `findLogicOwner(target)`: идти от папки цели вверх (или от самой
     цели, если она — директория или её имя равно `logicDir`), найти первую
     папку с именем `logicDir`; если у её родителя нет `indexFile` — вернуть
     `null` (такое правило не применяет);
   - если владелец не найден — пропустить;
   - если исходный файл находится внутри `logicRoot` этого владельца —
     пропустить (импорты внутри того же logic не регулируются);
   - если исходный файл — `owner/indexFile`:
     - относительный specifier — пропустить;
     - иначе диагностика про относительный путь;
   - иначе — диагностика про приватность logic.
4. Диагностики содержат строку узла ссылки (`getLine`).

## Сообщения

- Источник — `Component/index.tsx`, но импорт через алиас:
  `Импорт из logic разрешён только относительным путём: "<specifier>".`
- Любой другой источник:
  `Импорт в приватный logic компонента «<путь owner>» запрещён: доступен только из его index.tsx (относительным путём).`
  Имя `index.tsx` подставляется из `config.indexFile`.

## Конфигурация

```ts
{
  logicDir: "logic",
  indexFile: "index.tsx",
  aliasPrefix: "~/",
}
```

## Примеры тестов

- Импорт `./logic/usePresenter` из `index.tsx` — ок.
- Импорт файлов того же `logic` — ок; импорт `logic` другого компонента из
  своего `logic` — ошибка.
- Общий `src/logic` без `src/index.tsx` — правило не проверяет.

## Запуск

```bash
node scripts/architecture/rules/logic-isolation/logic-isolation.js
node scripts/architecture/rules/logic-isolation/logic-isolation.js src/pages
```

В общем прогоне: `npm run lint:arch:logic-isolation`.
