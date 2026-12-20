# import-paths

## Назначение

Правило выбирает между относительным путём и алиасом `~`:

- текущая/соседняя папка и движение вглубь — относительный путь;
- движение вверх выше соседней папки (два и более `../`) — алиас `~`;
- импорт не должен выходить за пределы `src`.

## Алгоритм

1. Берёт файлы из `getSourceFiles(root, startPath)`; `startPath` по умолчанию `src`.
2. Пропускает `.css`-файлы.
3. Парсит файл, получает все ссылки на модули.
4. Для каждой ссылки вызывает `getImportPathIssue(root, file, specifier)`.

### `getImportPathIssue`

1. Локальным считается только specifier:
   - `~` или `~/...`;
   - `.` / `..` / `./...` / `../...`.
     Иначе возвращается `null` (внешние пакеты не проверяются).
2. Убирает `?`/`#`-хвосты и разрешает цель:
   - `~` → `<root>/src`;
   - `~/x` → `<root>/src/x`;
   - относительный → от папки текущего файла.
3. Проверяет, что цель внутри `src`:
   - alias вне `src` → `Алиас "~" должен указывать внутрь src: "<specifier>".`
   - относительный вне `src` → `Локальный импорт выходит за пределы src: "<specifier>".`
4. Считает `parentSegments` — сколько ведущих `..` в относительном пути от папки
   файла до цели.
5. Если `parentSegments >= 2` и specifier относительный:
   `Импорт выше соседней папки должен идти через алиас "~": замените "<specifier>" на "<алиас>".`
   Алиас строится как `~/` + путь от `<root>/src` до цели.
6. Если `parentSegments < 2` и specifier — алиас:
   `Импорт из текущей или соседней папки должен быть относительным: замените "<specifier>" на "<относительный путь>".`
   Относительный путь: `./` для пустого, иначе `../...` или `./...`.
7. Иначе нарушений нет.

Диагностика добавляется со строкой узла ссылки.

## Примеры

Допустимо:

```ts
import { helper } from "./helper";
import { presenter } from "./logic/usePresenter";
import { other } from "../other";
import { shared } from "~/shared/utils";
import { core } from "~/core/registry";
```

Нарушения:

```ts
// файл src/routes/demo/logic/usePresenter.ts
import { x } from "~/routes/demo/logic/types"; // ожидается "./types"
import { helper } from "~/routes/demo/helper"; // ожидается "../helper"
import { a } from "../../storages/shows"; // ожидается алиас "~"
```

## Экспорты

- `getImportPathIssue(root, file, specifier)` — проверка одной ссылки (используется тестами).
- `checkImportPaths(root, startPath = "src")`.

## Запуск

```bash
node scripts/architecture/rules/import-paths/import-paths.js src/main.tsx
node scripts/architecture/rules/import-paths/import-paths.js src/routes src/features
node scripts/architecture/rules/import-paths/import-paths.js --path src
```

В общем прогоне: `npm run lint:arch:import-paths`.
