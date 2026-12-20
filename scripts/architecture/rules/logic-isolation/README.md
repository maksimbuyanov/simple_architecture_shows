# logic-isolation

## Назначение

`logic/` любого компонента — его приватное пространство. Импортировать файлы
оттуда может только `Component/index.tsx` этого компонента, и только
относительным путём. Импорты внутри того же `logic/` не ограничиваются новыми
правилами.

Это касается и страницы: `src/routes/<page>/logic/` принадлежит странице и
доступен только её `index.tsx`. Общие для компонентов страницы хелперы живут не
в `logic/`, а в `utils/`, `storages/`, `tasks/` или `components/` на уровне
страницы — эти папки доступны компоненту и всем его потомкам. Общий
`src/logic/` без `index.tsx` (например, кросс-фичевые хуки) правилом не
проверяется.

Это правило не требует `logic/index.ts` и не реэкспортирует логику через
`index.ts`. Речь именно о файле компонента `Component/index.tsx`.

## Область и определения

- Проверяется весь `src` (по умолчанию `startPath = "src"`), включая тестовые
  файлы.
- **Logic-владелец** — ближайшая вверх папка с именем `logic`. Владелец
  проверяется, только если у его родителя есть `index.tsx`. Если владельца
  проверить нельзя (например, `src/logic` или `src/app/logic`, где родитель —
  папка без `index.tsx`), цель не проверяется.
- **Локальный specifier** — `.`, `..`, `./...`, `../...`, `~`, `~/...`.
- Относительный specifier — `.`, `..`, `./...`, `../...`.
- `~` → `<root>/src`; `~/x` → `<root>/src/x`; относительный — от папки файла.
  Перед разрешением из specifier убираются `?`/`#`-хвосты.

## Разрешено

1. Импорт из того же `logic/` (любой файл внутри его директории, включая
   `logic/tasks`, `logic/__test__` и т.д.) — этим правилом не проверяется.
2. Импорт собственного `logic/` из `Component/index.tsx` **относительным путём**:

```ts
// src/routes/demo/index.tsx
import { usePresenter } from "./logic/usePresenter";
```

```ts
// src/routes/demo/child/index.tsx
import { helper } from "./logic/helper";
```

## Запрещено

1. Импорт logic компонента из других слоёв этого компонента:

```ts
// src/routes/demo/child/tasks/save.ts
import { helper } from "../logic/helper";

// src/routes/demo/child/components/grandchild/index.tsx
import { helper } from "../../logic/helper";
```

2. Импорт logic одного компонента из logic другого компонента:

```ts
// src/routes/demo/components/first/logic/helper.ts
import { helper } from "~/routes/demo/components/second/logic/helper";
```

3. Импорт logic компонента из его `index.tsx` через алиас (нужен относительный
   путь):

```ts
// src/routes/demo/child/index.tsx
import { helper } from "~/routes/demo/child/logic/helper";
```

4. Импорт logic страницы из её компонента:

```ts
// src/routes/demo/child/index.tsx
import { usePresenter } from "../../logic/usePresenter";
```

5. Импорт logic компонента из файла вне компонента:

```ts
// src/app/App.tsx
import { helper } from "~/routes/demo/child/logic/helper";
```

## Алгоритм

1. Берёт файлы из `getSourceFiles(root, startPath)`; учитываются расширения
   `.ts .tsx .js .jsx`.
2. Парсит файл и получает все ссылки на модули (`getModuleReferences`).
3. Для каждой ссылки:
   - если specifier не локальный — пропустить;
   - разрешить `target`;
   - найти `findLogicOwner(target, config)`: идти от папки цели вверх (или от самой
     цели, если она — директория или её имя равно `logicDir`), найти первую
     папку с именем `logicDir`; если у её родителя нет `indexFile` — вернуть
     `null` (правило не применяется);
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

- Импорт `./logic/helper` из `index.tsx` компонента или страницы — ок.
- Импорт `../../logic/usePresenter` из компонента страницы — ошибка: logic
  страницы приватна.
- Импорт `~/.../components/child/logic/helper` из `child/index.tsx` — ошибка.
- Импорт logic одного компонента из logic другого — ошибка.
- Общий `src/logic` без `src/index.tsx` — правило не проверяет.

## Запуск

```bash
node scripts/architecture/rules/logic-isolation/logic-isolation.js
node scripts/architecture/rules/logic-isolation/logic-isolation.js src/routes
```

В общем прогоне: `npm run lint:arch:logic-isolation`.
