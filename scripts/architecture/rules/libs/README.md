# libs

## Назначение

Слой `libs` оборачивает внешний мир и содержит атомарные переиспользуемые модули.
У модуля есть необязательные `core/`, `utils/` и `adapters/`:

- `core/` не импортирует React (`react`, `react-dom` и их подпути);
- `core/` не импортирует `adapters/` — ни своего модуля, ни другого libs-модуля;
- `utils/` может использовать `core/` и `adapters/`;
- `adapters/` может использовать `utils/` и `core/`.

Модуль может состоять только из `utils/` и `index.ts` — это группа утилит одного
домена без внешнего API. Папки `adapters/` и `core/` необязательны.

Внутри модуля `libs` импорты должны быть относительными и указывать на конкретный
файл (`./helper`, `../utils/format`), а не на alias, папку или внутренний `index.ts`.
Другой модуль `libs` подключается через его публичный `index.ts`. В `index.ts`
перечисляется только то, что модуль отдаёт наружу: функции, классы, хуки, адаптеры и
типы.

## Конфигурация

`DEFAULT_CONFIG`:

```ts
{
  libsRoot: "src/libs",
  coreDir: "core",
  adaptersDir: "adapters",
  aliasPrefix: "~/",
}
```

Все значения можно переопределить вторым аргументом `checkLibs` (первый — `root`),
третий аргумент — конфиг. `startPath` по умолчанию — `src/libs`.

## Алгоритм

1. Получает файлы из `getSourceFiles(root, startPath)`; оставляет расширения
   `.ts .tsx .js .jsx`.
2. `getLibSegment(root, target, config)`:
   - путь относительно `root` в POSIX;
   - должен начинаться с `<libsRoot>/`;
   - делит остаток на сегменты; нужны минимум два сегмента и непустое имя модуля;
   - возвращает `{ module: segment[0], segment: segment[1] }`.
3. Проверяются только файлы, у которых `segment === coreDir` (файлы в `core/`
   модуля). `parseSourceFile`.
4. Для каждой ссылки на модуль:
   - если specifier импортирует React (`react`, `react/...`, `react-dom`,
     `react-dom/...`) → диагностика на строке ссылки:
     `core не должен зависеть от React: импорт «<specifier>» связывает ядро с фреймворком. Вынесите интеграцию с React в adapters/.`
     и переход к следующей ссылке;
   - иначе разрешает цель: `~` → `root/src`, alias `~/x` → `root/src/x`,
     относительный → от папки файла; иначе `null`;
   - если цель попала в `adapters/` **любого** модуля libs (по `getLibSegment`
     её второй сегмент равен `adaptersDir`) → диагностика:
     `core не должен импортировать adapters: «<specifier>» направлен в обратную сторону. Зависимость идёт adapters → core.`

Проверка не запрещает `core` импортировать `core` другого модуля или `index.ts`
модуля. Запрет React проверяется первым; импорт `react` никогда не считается
импортом adapters. Файлы `utils/` и `adapters/` этой проверкой не ограничиваются:
им разрешено использовать `core`, `utils` и `adapters` в соответствии с
контрактом модуля.

## Примеры

Допустимо:

```ts
// src/libs/location/core/get-current-coordinates.ts
import { request } from "~/libs/location/core/request";
import { helper } from "./helper";
```

Нарушения:

```ts
// core
import { useState } from "react";
import { hook } from "~/libs/location/adapters/use-get-current-address";
import { convert } from "../adapters/convert-raw-address";
```

`adapters/` может импортировать `core` и React — это не проверяется как нарушение.

## Экспорты

- `DEFAULT_CONFIG`
- `checkLibs(root, startPath = "src/libs", config = DEFAULT_CONFIG)`

## Запуск

```bash
node scripts/architecture/rules/libs/libs.js
```

В общем прогоне: `npm run lint:arch:libs`.
