# Архитектурные проверки

[Рекурсивный анализ страниц и подключение проверок](rules/level/README.md) запускается отдельно через `npm run lint:arch:level`. [Правила для выбранного файла](../../docs/architecture/level-rules.md) доступны через `npm run arch:rules -- <путь>`.

## Устройство

```text
scripts/architecture/
  check.js                 — запуск всех правил
  lib/
    common.js              — общий парсер, обход файлов и CLI-обвязка
  rules/
    <name>/
      <name>.js            — скрипт правила: export check<Name> + CLI через runCheck
      <name>.test.js       — node:test тесты правила
      README.md            — описание правила, алгоритма и примеров
  tests/
    fixtures.js            — общие тестовые фикстуры
    parser.test.js         — тесты парсера
    scope.test.js          — тесты CLI и выбора области
```

Каждое правило можно запустить отдельно:

```bash
node scripts/architecture/rules/<name>/<name>.js
node scripts/architecture/rules/<name>/<name>.js --path src/routes
npm run lint:arch:<script-name>   # если есть отдельный npm-скрипт
```

Все правила и тесты:

```bash
npm run lint:arch
npm run lint:arch -- --skip-rule=import-groups
npm test
```

Флаг `--skip-rule=<имя>` отключает указанную проверку на один запуск общего линтера. Его можно передать несколько раз.

## Контракт общих функций `lib/common.js`

Правила и их тесты используют общий модуль. Ниже — точное поведение функций,
которое важно сохранить при переписывании правил на другом языке.

### Файлы и пути

- `DEFAULT_START_PATH = "src/routes"` — область по умолчанию для правил,
  которые её используют.
- `walkFiles(startRoot)`:
  - если путь не существует — `[]`;
  - если это файл — `[путь]`;
  - иначе рекурсивно обходит директории, собирает файлы и возвращает их
    отсортированными на каждом уровне.
- `getSourceFiles(root, startPath = DEFAULT_START_PATH)`:
  - `startPath` может быть строкой или массивом строк;
  - каждый путь разрешается от `root`;
  - результат `walkFiles` фильтруется по расширениям
    `.ts .tsx .js .jsx .css`;
  - дубликаты убираются через `Set`.
- `walkDirectories(startRoot)`:
  - если путь не директория — `[]`;
  - рекурсивно возвращает вложенные директории (не `startRoot`);
  - сортирует на каждом уровне.
- `relativePath(root, target)` — POSIX-путь `target` относительно `root`.
- `toPosix(value)` — заменяет разделители пути на `/`.
- `isCoreFile(root, file)` — `true`, если путь файла относительно `src`
  равен `core` или начинается с `core/`.

### Парсинг

- `parseSourceFile(file)`:
  - читает файл как UTF-8;
  - `@babel/parser.parse` с `sourceType: "module"`;
  - плагины: `typescript`, `jsx` (только для `.tsx`),
    `["decorators", { version: "2023-11" }]`, `decoratorAutoAccessors`.
- `getLine(_sourceFile, node)` — `node.loc?.start.line ?? 1`.
- `walkAst(node, visit)` — рекурсивный обход всех AST-узлов с полем `type`;
  пропускает служебные ключи `loc`, `start`, `end`, `range`, `tokens`,
  `comments`.
- `getModuleReferences(sourceFile)` — собирает ссылки на модули из:
  - `ImportDeclaration`, `ExportNamedDeclaration`, `ExportAllDeclaration` со
    строковым `source`;
  - `TSImportEqualsDeclaration` с `TSExternalModuleReference` и строковым
    выражением;
  - `CallExpression`, где callee — `Import` или `Identifier` с именем
    `require`, а первый аргумент — `StringLiteral`;
  - `ImportExpression` со строковым `source`.
    Возвращает `{ specifier, node, literal }`; `node` — узел импорта/вызова.
- `getComponentDeclarations(sourceFile)`:
  - идёт только по `sourceFile.program.body`;
  - разворачивает `ExportNamedDeclaration` / `ExportDefaultDeclaration`;
  - компонент — `FunctionDeclaration` с именем под `/^[A-Z][A-Za-z0-9]*$/`,
    либо `VariableDeclaration` с `Identifier` и инициализатором
    `ArrowFunctionExpression` / `FunctionExpression` с таким же именем;
  - возвращает `{ name, declaration, node }`: для функции `node` —
    `FunctionDeclaration`, для переменной — `VariableDeclarator`.

### CLI и вывод

- `parseCheckArguments(argv = process.argv.slice(2))`:
  - принимает позиционные пути, `--path <path>`, `--path=<path>`;
  - неизвестный аргумент, начинающийся с `--`, выбрасывает ошибку;
  - возвращает `{ root: process.cwd(), startPath: targets[0] ?? DEFAULT_START_PATH, targets }`.
- `runCheck(moduleUrl, name, check, defaultStartPath)`:
  - выполняется только если модуль запущен как основной скрипт;
  - берёт цели из CLI, иначе `[defaultStartPath]`;
  - вызывает `check(root, target)` для каждой цели и объединяет диагностики;
  - печатает каждую как `[name] file:line — message` (если строки нет —
    `[name] file — message`) и выставляет `process.exitCode = 1` при ошибках.
- `printDiagnostics`, `uniqueDiagnostics` используются общим `check.js`:
  - уникальность определяется парой `file`, `line`, `message`.
- Диагностика правила — объект `{ file, line?, message }`, где `file` —
  POSIX-путь относительно корня.

## Тестовые фикстуры

`tests/fixtures.js`:

- `createProject(t)` — создаёт временную папку с `src` внутри и удаляет её
  после теста через `t.after`.
- `writeFixture(root, file, content = "")` — создаёт файл с содержимым
  (родительские папки создаются автоматически).

## Как добавить правило

1. Создать папку `rules/<name>/`.
2. Положить скрипт `<name>.js`, тест `<name>.test.js` и `README.md` с
   алгоритмом и примерами.
3. Импортировать check-функцию в `check.js` и добавить в массив `checks`.
4. При необходимости добавить npm-скрипт `lint:arch:<name>`.
5. Убедиться, что `npm test` проходит.
