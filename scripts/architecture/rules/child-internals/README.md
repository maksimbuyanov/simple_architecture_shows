# child-internals

## Назначение

Проверяет доступ между компонентами. Компонент — папка с `index.tsx`; он
импортирует только:

- прямые дочерние компоненты — через их публичный `index.tsx`;
- соседние компоненты — через их публичный `index.tsx`;
- общие папки `components/`, `utils/`, `storages/`, `tasks/` своего уровня и
  любого предка — из них доступно всё (но внутренности вложенных компонентов
  всё равно закрыты их публичным входом);
- файлы собственного компонента.

Внутренности любого чужого компонента запрещены: `logic/`, `tasks/`,
`storages/`, `utils/`, `components/`, `types.ts` и другие файлы доступны только
через публичный `index.tsx`. Приватность `logic/` дополнительно проверяет
[`logic-isolation`](../logic-isolation/README.md); это правило такие импорты
пропускает, чтобы не дублировать диагностику.

Важно:

- `components/`, `utils/`, `storages/`, `tasks/` доступны компоненту на своём
  уровне и всем его потомкам;
- `logic/` доступен только `index.tsx` своего уровня (и файлам внутри этого
  `logic/`);
- компонент, лежащий в `components/`, считается переиспользуемым: он не
  импортирует UI-соседей из соседних папок, только другие переиспользуемые;
- правило не проверяет тестовые файлы (`__test__`, `*.test.*`, `*.spec.*`);
- для файлов вне компонентов (например, `app/`) сохраняется правило композиции:
  страница/компонент импортируется через публичный `index.tsx`;
- правило проверяет доступ, а не размещение: требование «`components/` только если
  компонент используется ниже по дереву» остаётся правилом стандарта и применяется
  вручную/агентом; скрипт не анализирует, кто кого использует.

## Схема

```
parent/
  index.tsx
  child/
    index.tsx
    components/
      child-button/
        index.tsx
  child2/
    index.tsx
    child2-helper/
      index.tsx
  components/
    reusable/
      index.tsx
```

Разрешено:

- `parent/index` → `parent/child/index`, `parent/child2/index`,
  `parent/components/reusable/index`;
- `parent/child/index` → `parent/child2/index`,
  `parent/components/reusable/index`,
  `parent/child/components/child-button/index`;
- `parent/child2/index` → `parent/child/index`,
  `parent/child2/child2-helper/index`,
  `parent/components/reusable/index`;
- `parent/child/components/child-button/index` → `parent/components/reusable/index`
  (внук может импортировать `components/` предка), а также общие
  `components/`, `utils/`, `storages/`, `tasks/` всех своих предков;
- `parent/child2/child2-helper/index` → `parent/components/reusable/index` по той
  же причине.

Запрещено:

- `parent/child/components/child-button/index` → `parent/child/index` или
  `parent/index` (вверх к index предка) и `parent/child2/index` (дяде);
- `parent/child/components/child-button/index` → `parent/child2/components/...`
  (компонент другой ветки);
- `parent/components/reusable/index` → `parent/child/index` и
  `parent/child2/index` (переиспользуемый не импортирует UI-соседей), а также
  `parent/index`;
- любой компонент → внутренности чужого компонента: `logic/`, `tasks/`,
  `storages/`, `utils/`, `components/` и `types.ts`;
- любой компонент → `logic/` предка: `logic/` доступен только `index.tsx`
  своего уровня.

Для `components/` и остальных общих папок действует правило: компонент внутри
них остаётся компонентом. Например, `parent/components/reusable/logic/helper`
недоступен снаружи — только `parent/components/reusable/index`.

## Конфигурация

```ts
{
  indexFile: "index.tsx",
  logicDirName: "logic",
  sharedFolders: ["components", "utils", "tasks", "storages", "storage"],
  componentsDirName: "components",
  aliasPrefix: "~/",
}
```

`startPath` по умолчанию — `src` (а не `src/routes`).

## Термины и вспомогательные функции

- **Компонент** — папка, в которой есть `indexFile`.
- **Компонент-владелец файла** — ближайшая вверх папка с `indexFile`, начиная с
  папки самого файла (включительно).
- **Родитель компонента** — ближайшая вверх папка с `indexFile` строго выше
  компонента.
- **Переиспользуемый компонент** — компонент, лежащий внутри
  `componentsDirName` своего родителя.
- **Локальный specifier** — `.` / `..` / `./...` / `../...` / `~` / `~/...`.
- `findComponentRoot(startDirectory, root, config)` — идёт вверх, начиная с
  `startDirectory`, и возвращает первую папку с `indexFile`; если не находит —
  `null`.
- `findComponentOf(target, root, config)` — ближайший компонент цели.
- `findParentComponent(component, root, config)` — ближайший компонент выше.
- `getAncestors(component, root, config)` — сам компонент и все его предки-компоненты.
- `isAncestorOrSelf(ancestor, component, root, config)` — проверка предка или себя.
- `isReusable(component, root, config)` — компонент находится в `components/`
  своего родителя.
- `isPublicEntry(target, component, config)` — истина для самой папки компонента,
  его `indexFile` и `component/index`.
- `isInSharedFolder(component, target, config)` — цель лежит внутри
  `component/<sharedFolders>/...` (но не внутри вложенного компонента).
- `findBoundaryRoot(sourceRoot, target, root, config)` — для источников вне
  компонентов: если исходного компонента нет, берётся самый верхний компонент
  цели, затем самый верхний дочерний компонент на пути к цели.

## Алгоритм

1. Получает файлы из `getSourceFiles(root, startPath)`; проверяются только
   расширения `.ts .tsx .js .jsx`; тестовые файлы пропускаются.
2. Для каждого файла:
   - находит `sourceRoot` как ближайший компонент его папки (может быть `null`);
   - парсит файл и получает ссылки на модули (`getModuleReferences`).
3. Для каждой ссылки:
   - если specifier не локальный — пропустить;
   - убрать `?`/`#`-хвосты и разрешить цель (`~` → `root/src`,
     `~/x` → `root/src/x`, иначе относительно папки файла);
   - если `sourceRoot` нет — проверить только границу композиции (как раньше):
     публичный вход дочернего компонента разрешён, внутренности — нет;
   - если цель вне компонентов — пропустить;
   - если цель в `logic/` компонента — пропустить (зона `logic-isolation`);
   - если цель в том же компоненте — пропустить;
   - для публичного входа другого компонента `D`: разрешить, если `D` — прямой
     потомок источника, сосед источника, либо лежит в общих
     `components/utils/tasks/storages` предка; для переиспользуемого источника
     сосед разрешён только если он тоже переиспользуемый;
   - для непубличной цели: разрешить, если она лежит в общих папках
     компонента-предка; иначе диагностика про внутренности компонента.
4. Диагностики содержат строку узла ссылки (`getLine`).

Проверяются статические импорты/реэкспорты, `require`, `import(...)` — всё, что
возвращает `getModuleReferences`.

## Сообщения

- `Импорт во внутренности компонента «<путь>» запрещён: доступен только его публичный index.tsx.`
- `Компонент «<цель>» недоступен из «<источник>»: разрешены прямые дочерние и соседние компоненты, а также общие components/utils/tasks/storages предков.`
- `Компонент «<цель>» недоступен из переиспользуемого «<источник>»: переиспользуемые компоненты импортируют только другие переиспользуемые.`

Вместо `index.tsx` подставляется `config.indexFile`.

## Примеры тестов

- Публичный вход дочернего компонента — ок.
- Внутренности дочернего компонента (`tasks`, `storages`, `utils`, `types`,
  `components`) — ошибка.
- Соседний компонент через публичный `index.tsx` — ок; его внутренности — ошибка.
- Подъём к `index.tsx` родителя — ошибка.
- `components/` предка доступен потомку (в том числе внуку) — ок.
- `utils/tasks/storages` предка доступны потомку — ок.
- `components/` дочернего компонента родителю недоступны — ошибка.
- Переиспользуемый компонент не импортирует UI-соседа — ошибка.
- `logic/` — не зона этого правила (проверяет `logic-isolation`).
- Тестовые файлы пропускаются.
- Источники вне компонентов проверяют только границу публичного входа.

## Запуск

```bash
node scripts/architecture/rules/child-internals/child-internals.js
node scripts/architecture/rules/child-internals/child-internals.js src/routes
```

В общем прогоне: `npm run lint:arch:child-internals`.
