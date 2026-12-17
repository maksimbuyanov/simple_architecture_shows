# child-internals

## Назначение

Запрещает импортировать внутренности дочернего компонента. Из родителя или из
файла вне компонентов можно обратиться к дочернему компоненту только через его
публичный `index.tsx` (или саму папку компонента).

Например, это разрешено:

```ts
import { Child } from "../components/child";
```

А это запрещено:

```ts
import { helper } from "../components/child/logic/helper";
import { task } from "../components/child/tasks/save";
import { Props } from "../components/child/types";
import { Grandchild } from "../components/child/components/grandchild";
```

Правило проверяет импорты вниз: от компонента к его дочернему компоненту, а также
импорты из файлов вне компонентов вглубь любого компонента.

## Конфигурация

```ts
{
  indexFile: "index.tsx",
  aliasPrefix: "~/",
}
```

`startPath` по умолчанию — `src` (а не `src/pages`).

## Термины и вспомогательные функции

- **Компонент** — папка, в которой есть `indexFile`.
- **Компонент-владелец файла** — ближайшая вверх папка с `indexFile`, начиная с
  папки самого файла (включительно).
- **Локальный specifier** — `.` / `..` / `./...` / `../...` / `~` / `~/...`.
- `findComponentRoot(startDirectory, root, config)` — идёт вверх, начиная с
  `startDirectory`, и возвращает первую папку с `indexFile`; если не находит —
  `null`.
- `findChildRoot(sourceRoot, target, config)`:
  - `targetDirectory` = `target`, если это существующая директория, иначе
    `dirname(target)`;
  - если `targetDirectory` не внутри `sourceRoot` или равен `sourceRoot` — `null`;
  - идёт по сегментам пути от `sourceRoot` к `targetDirectory` и возвращает
    **самый верхний** встреченный дочерний компонент (папку с `indexFile`).
- `findTopmostComponentRoot(startDirectory, root, config)` — самый верхний
  компонент среди предков `startDirectory` (включая его), либо `null`.
- `findBoundaryRoot(sourceRoot, target, root, config)`:
  - если у исходного файла есть `sourceRoot`, берётся он;
  - иначе берётся `findTopmostComponentRoot` от папки цели;
  - затем `findChildRoot(anchorRoot, target, config)`.
- `isPublicEntry(target, childRoot, config)` — истина для:
  - самой папки `childRoot`;
  - `childRoot/indexFile`;
  - `childRoot/index` (без расширения).

## Алгоритм

1. Получает файлы из `getSourceFiles(root, startPath)`; проверяются только
   расширения `.ts .tsx .js .jsx`.
2. Для каждого файла:
   - находит `sourceRoot` как ближайший компонент его папки (может быть `null`);
   - парсит файл;
   - получает ссылки на модули (`getModuleReferences`).
3. Для каждой ссылки:
   - если specifier не локальный — пропустить;
   - убрать `?`/`#`-хвосты и разрешить цель (`~` → `root/src`,
     `~/x` → `root/src/x`, иначе относительно папки файла);
   - вычислить `boundaryRoot = findBoundaryRoot(sourceRoot, target, root, config)`;
   - если границы нет или цель — публичный вход дочернего компонента —
     пропустить;
   - иначе диагностика на строке ссылки:
     `Импорт заходит во внутренности дочернего компонента «<путь компонента>». Разрешён только его публичный index.tsx.`
     Вместо `index.tsx` подставляется `config.indexFile`.

Проверяются статические импорты/реэкспорты, `require`, `import(...)` и
`import()` expression — всё, что возвращает `getModuleReferences`.

Правило не проверяет импорты между соседними компонентами и пропускает импорты
вверх/в сторону, если цель не является дочерним компонентом относительно
источника. Эти границы закрывают `page-isolation` и `logic-isolation`.

## Запуск

```bash
node scripts/architecture/rules/child-internals/child-internals.js
node scripts/architecture/rules/child-internals/child-internals.js src/pages
```

В общем прогоне: `npm run lint:arch:child-internals`.
