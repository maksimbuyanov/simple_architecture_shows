# page-isolation

## Назначение

Проверяет границы страниц и компонентов:

- файлы одной страницы не импортируют файлы другой страницы;
- `app/` (и любой код вне страниц) не импортирует приватные tasks страницы;
- внутри страницы компонент не импортирует внутренности другого компонента
  (кроме публичного `index.tsx`), а также не обходит границы приватных tasks.

Правило работает по `src` и по умолчанию включает все файлы исходников
расширений `.ts .tsx .js .jsx`.

## Конфигурация

`DEFAULT_CONFIG`:

```ts
{
  routesRoot: "src/routes",
  indexFile: "index.tsx",
  aliasPrefix: "~/",
  privateTasksDir: "logic/tasks",
  sharedLayers: [
    "src/utils",
    "src/storages",
    "src/logic",
    "src/tasks",
    "src/libs",
  ],
}
```

`sharedLayers` сейчас носит справочный характер и в алгоритме проверки не
участвует: всё вне `routesRoot` считается «не страницей».

## Термины

- **Страница** — первый сегмент пути после `routesRoot`:
  `src/routes/<page>/...`. Для `src/routes` и `src/routes/<page>` имя даёт
  `getPageName`.
- **Компонент** — папка с `indexFile`; корень страницы тоже может быть
  компонентом.
- **Приватный task** — путь, в котором есть `privateTasksDir` как отдельный
  сегмент (`logic/tasks/...`).
- **Публичный вход компонента** — сама папка компонента или её `indexFile`.

## Вспомогательные функции

- `getPageName(root, target, config)` — путь относительно `root` в POSIX;
  если он начинается с `<routesRoot>/`, вернуть первый сегмент после префикса,
  иначе `null`. Пустой сегмент тоже даёт `null`.
- `resolveSpecifier(root, file, specifier, config)` — `~` → `root/src`,
  `~/x` → `root/src/x`, относительный → от папки файла; внешние пакеты дают
  `null`.
- `isDirectoryPath(target)` — `statSync(target).isDirectory()`, а при ошибке
  считает директорией путь без расширения.
- `getComponentRoot(pageRoot, target, config)`:
  - берёт директорию цели (`target`, если это директория, иначе `dirname`);
  - если она не внутри `pageRoot` — `null`;
  - идёт вверх до `pageRoot`, возвращает первую папку с `indexFile`, иначе `null`.
- `isPrivateTask(root, target, config)` — regex
  `(?:^|/)logic/tasks(?:/|$)` (с учётом `privateTasksDir`) по пути относительно `root`.
- `isComponentRootEntry(target, componentRoot, config)` — `target` равен папке
  компонента или `componentRoot/indexFile`.

## Алгоритм

1. Получает файлы из `getSourceFiles(root, startPath)`; `startPath` по умолчанию
   `src`, фильтр — `.ts .tsx .js .jsx`.
2. Парсит файл, вычисляет `sourcePage = getPageName(root, file)`.
3. Для каждой ссылки на модуль:
   - разрешает `target` и вычисляет `targetPage`;
   - **если обе страницы есть и они разные** — диагностика на строке ссылки:
     `Страница «<sourcePage>» импортирует «<targetPage>» из соседней страницы. Общее выносите в utils/storages, композицию — в app.`
     и переход к следующей ссылке;
   - **если источника-страницы нет, а цель — на странице**:
     - если цель — приватный task:
       `Приватный task «<путь>» нельзя импортировать снаружи страницы. Используйте публичные tasks/ или app-level task.`
     - иначе ничего; переход к следующей ссылке;
   - **если одной из страниц нет** — пропустить;
   - иначе проверить границу компонентов (см. ниже).

### Проверка границы компонентов (`checkComponentBoundary`)

1. Повторно проверяет, что обе страницы есть и совпадают; если нет — выход.
2. Берёт `pageRoot = root/routesRoot/<page>`, `sourceRoot` и `targetRoot`
   через `getComponentRoot`. Если `targetRoot` нет — выход.
3. Если цель — приватный task:
   - если `sourceRoot !== targetRoot` — диагностика:
     `Приватный task «<путь>» нельзя импортировать снаружи его компонента. Используйте публичные tasks/ или вынесите на общий уровень.`
   - далее выход в любом случае.
4. Если `sourceRoot` нет или `sourceRoot === targetRoot` — выход.
5. Если `sourceRoot` и `targetRoot` вложены друг в друга
   (`sourceRoot` внутри `targetRoot` или наоборот) — выход: свой компонент, его
   предки и потомки доступны целиком.
6. Пусть `targetParent = dirname(targetRoot)`:
   - `isSibling` — `dirname(sourceRoot) === targetParent`;
   - `parentIsComponent` — есть ли `targetParent/indexFile`.
     Если `(isSibling || !parentIsComponent)` и цель — публичный вход
     (`isComponentRootEntry`) — выход.
7. Иначе диагностика:
   `Импорт заходит внутрь компонента «<путь targetRoot>». Используйте его index.tsx или вынесите общее на уровень выше.`
   (`index.tsx` подставляется из `config.indexFile`).

Диагностика в этом шаге получает строку узла ссылки.

## Примеры

Допустимо внутри страницы:

```ts
// src/routes/catalog/index.tsx
import { local } from "./local";
import { task } from "~/routes/catalog/tasks/save";
import { shared } from "~/shared/utils";
import { core } from "~/core/registry";
import { Entity } from "~/backend/contract/entities";
import { external } from "react";
```

Запрещено из соседней страницы:

```ts
import { session } from "~/routes/auth/storages/session";
export { logout } from "~/routes/auth/logic/tasks/logout";
```

Запрещено из `app/` в приватный task страницы:

```ts
import { secret } from "~/routes/demo/logic/tasks/secret";
```

## Запуск

```bash
node scripts/architecture/rules/page-isolation/page-isolation.js
node scripts/architecture/rules/page-isolation/page-isolation.js src/routes/demo
```

В общем прогоне: `npm run lint:arch:page-isolation`.
