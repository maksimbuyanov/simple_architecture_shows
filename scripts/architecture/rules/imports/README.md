# imports

## Назначение

Локальные импорты должны быть без расширения файла и без явного `/index` в
конце пути.

## Правило

Локальный импорт здесь — specifier, который начинается с точки или с `~/`.
Внешние пакеты (`react`, `@mantine/...`) не проверяются.

Запрещено:

```ts
import { Props } from "./types.ts";
import { Child } from "./child/index";
export { config } from "~/shared/config.json";
const load = () => import("~/shared/utils/helper.js");
```

Разрешено:

```ts
import { helper } from "~/shared/utils/helper";
import { Child } from "./child";
export { helper } from "~/shared/utils/helper";
```

## Алгоритм

1. Берёт файлы из `getSourceFiles(root, startPath)` (по умолчанию `src/routes`).
2. Пропускает файлы с расширением `.css`.
3. Парсит файл и получает ссылки на модули через `getModuleReferences`.
4. Для каждой ссылки:
   - если specifier не начинается с `.` и не начинается с `~/` — пропустить;
   - убрать из specifier `?`- и `#`-хвосты (`split(/[?#]/, 1)[0]`);
   - если `path.extname(cleanSpecifier)` входит в множество
     `.ts .tsx .js .jsx .mts .cts .mjs .cjs .json .css .scss .sass .less`
     → диагностика `Локальный импорт должен быть без расширения файла: "<specifier>".`
     (проверяется первым);
   - иначе если cleanSpecifier подходит под `/(?:^|\/)index$/` →
     `Компонент нужно импортировать по папке, без "/index": "<specifier>".`

Диагностика получает строку узла ссылки (`getLine`).

## Запуск

```bash
node scripts/architecture/rules/imports/imports.js
```

В общем прогоне: `npm run lint:arch:imports`.
