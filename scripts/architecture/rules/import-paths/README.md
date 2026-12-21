# import-paths

## Назначение

Для исходников src/routes вне тестов View использует относительные пути к своим ресурсам и прямым детям. В других файлах этого же уровня допустимы относительные пути и алиас. Например, logic/usePresenter.ts может импортировать ../types и ./tasks/load. Вне своего уровня нужен ~/ от src. Параметры запроса и фрагменты сохраняются в предлагаемой замене. Правила доступа проверяются отдельно.

Импорты из `src/features/<name>/` за пределами этой фичи всегда оформляются через `~/features/<name>`, в том числе из другой фичи, `app/` и `main.tsx`. Внутри одной фичи действуют обычные правила путей для её слоя.

Для остальных областей и тестов действует общий алгоритм.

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
5. Если цель внутри фичи, а источник вне неё, требует `~/` и завершает проверку. Для страниц вне тестов применяет правило View выше и завершает проверку. Для остальных файлов, если `parentSegments >= 2` и specifier относительный:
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
// файл src/modules/demo/logic/usePresenter.ts
import { x } from "~/modules/demo/logic/types"; // ожидается "./types"
import { helper } from "~/modules/demo/helper"; // ожидается "../helper"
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
