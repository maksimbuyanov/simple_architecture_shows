# folder-names

## Назначение

Проверяет, что все папки в проверяемой области названы в **kebab-case**.
Исключение — служебная папка `__test__`.

## Правило

Допустимое имя папки: `my-feature`, `my-component`, `import-paths`.
Недопустимое: `MyFeature`, `bad_folder`, `-bad`, `bad-`.

## Алгоритм

1. По умолчанию проверяется `src/routes`; область можно переопределить аргументом `startPath`.
2. Рекурсивно обходит все директории внутри `path.resolve(root, startPath)`, сортируя имена на каждом уровне.
3. Сама стартовая директория не проверяется — проверяются только вложенные в неё папки.
4. Папки с именем `__test__` пропускаются на любом уровне.
5. Имя каждой остальной папки проверяется регулярным выражением:

   ```
   /^[a-z0-9]+(?:-[a-z0-9]+)*$/
   ```
6. При несовпадении добавляется диагностика без номера строки:
   - `file` — путь к папке относительно корня проекта, в POSIX-формате;
   - `message` — `Название папки должно быть в kebab-case.`

## Примеры

Нарушения:

```text
src/routes/BadFeature/index.tsx
src/routes/good-feature/bad_folder/index.tsx
src/routes/another-feature/-bad/index.tsx
```

Здесь будут три диагностики: `BadFeature`, `bad_folder`, `-bad`.

Допустимо:

```text
src/routes/my-feature/my-component/index.tsx
src/routes/my-feature/__test__/my-feature.test.ts
```

## Используемые общие функции

- `walkDirectories(startRoot)` — рекурсивно возвращает вложенные директории, сортируя их на каждом уровне; файлы и саму `startRoot` не включает.
- `relativePath(root, target)` — путь относительно корня проекта в POSIX-формате.
- `runCheck(moduleUrl, name, check, defaultStartPath)` — запускает проверку из CLI, печатает диагностики и выставляет `process.exitCode = 1`, если они есть.

## Запуск

```bash
node scripts/architecture/rules/folder-names/folder-names.js
node scripts/architecture/rules/folder-names/folder-names.js src/routes
```

В общем прогоне: `npm run lint:arch:folders`.
