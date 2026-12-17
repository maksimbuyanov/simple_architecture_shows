# logic-isolation

## Назначение

`logic/` **дочернего компонента** — его приватное пространство. Импортировать
файлы оттуда может только `Component/index.tsx` этого компонента, и только
относительным путём. Импорты внутри того же `logic/` не ограничиваются новыми
правилами.

`logic/` **страницы** (`src/pages/<page>/logic/`) — общий page-level слой: его
могут импортировать компоненты этой страницы. Это та же папка по имени, но не
приватная логика одного компонента.

Это правило не требует `logic/index.ts` и не реэкспортирует логику через
`index.ts`. Речь именно о файле компонента `Component/index.tsx`.

## Область и определения

- Проверяется весь `src` (по умолчанию `startPath = "src"`), включая тестовые
  файлы.
- **Logic-владелец** — ближайшая вверх папка с именем `logic`. Владелец
  проверяется, только если:
  - у его родителя есть `index.tsx`;
  - этот родитель не является корнем страницы
    (папкой первого уровня внутри `pagesRoot`).
    Если владельца проверить нельзя (например, `src/logic` или
    `src/pages/shows-search/logic`), цель не проверяется.
- **Локальный specifier** — `.`, `..`, `./...`, `../...`, `~`, `~/...`.
- Относительный specifier — `.`, `..`, `./...`, `../...`.
- `~` → `<root>/src`; `~/x` → `<root>/src/x`; относительный — от папки файла.
  Перед разрешением из specifier убираются `?`/`#`-хвосты.

## Разрешено

1. Импорт из того же `logic/` (любой файл внутри его директории, включая
   `logic/tasks`, `logic/__test__` и т.д.) — этим правилом не проверяется.
2. Импорт собственного `logic/` из `Component/index.tsx` **относительным путём**:

```ts
// src/pages/demo/components/child/index.tsx
import { helper } from "./logic/helper";
```

3. Импорт общего `logic/` страницы из компонента страницы:

```ts
// src/pages/demo/components/child/index.tsx
import { usePresenter } from "../../logic/usePresenter";
```

## Запрещено

1. Импорт logic дочернего компонента из других слоёв этого компонента:

```ts
// src/pages/demo/components/child/tasks/save.ts
import { helper } from "../logic/helper";

// src/pages/demo/components/child/components/grandchild/index.tsx
import { helper } from "../../logic/helper";
```

2. Импорт logic одного дочернего компонента из logic другого компонента:

```ts
// src/pages/demo/components/first/logic/helper.ts
import { helper } from "~/pages/demo/components/second/logic/helper";
```

3. Импорт logic дочернего компонента из его `index.tsx` через алиас (нужен
   относительный путь):

```ts
// src/pages/demo/components/child/index.tsx
import { helper } from "~/pages/demo/components/child/logic/helper";
```

4. Импорт logic дочернего компонента из файла вне компонента:

```ts
// src/app/App.tsx
import { helper } from "~/pages/demo/components/child/logic/helper";
```

## Алгоритм

1. Берёт файлы из `getSourceFiles(root, startPath)`; учитываются расширения
   `.ts .tsx .js .jsx`.
2. Парсит файл и получает все ссылки на модули (`getModuleReferences`).
3. Для каждой ссылки:
   - если specifier не локальный — пропустить;
   - разрешить `target`;
   - найти `findLogicOwner(root, target)`: идти от папки цели вверх (или от самой
     цели, если она — директория или её имя равно `logicDir`), найти первую
     папку с именем `logicDir`; если у её родителя нет `indexFile` или родитель
     является корнем страницы — вернуть `null` (правило не применяется);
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
  pagesRoot: "src/pages",
  logicDir: "logic",
  indexFile: "index.tsx",
  aliasPrefix: "~/",
}
```

`pagesRoot` определяет, какие папки считать страницами: direct-папка внутри
`pagesRoot` — корень страницы, её `logic` общий.

## Примеры тестов

- Импорт `./logic/helper` из вложенного `index.tsx` — ок.
- Импорт `../../logic/usePresenter` из компонента страницы — ок (logic страницы
  общий).
- Импорт `~/.../components/child/logic/helper` из `child/index.tsx` — ошибка.
- Импорт logic одного дочернего компонента из logic другого — ошибка.
- Общий `src/logic` без `src/index.tsx` — правило не проверяет.

## Запуск

```bash
node scripts/architecture/rules/logic-isolation/logic-isolation.js
node scripts/architecture/rules/logic-isolation/logic-isolation.js src/pages
```

В общем прогоне: `npm run lint:arch:logic-isolation`.
