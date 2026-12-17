# logic-structure

## Назначение

Презентер должен лежать в `logic/presenter.ts` или `logic/usePresenter.ts`.
Файлы `presenter.tsx` / `usePresenter.tsx` и презентеры вне `logic/` недопустимы.

## Правило

- Имя файла-презентера: `usePresenter` или `presenter` с расширением `.tsx` или `.ts`.
- Допустимый путь: `…/logic/presenter.ts` или `…/logic/usePresenter.ts`.
- Всё остальное, что похоже на презентер по имени, — нарушение.
- Проверка касается только имени файла и пути; содержимое файла не анализируется.

## Алгоритм

1. Берёт файлы из `getSourceFiles(root, startPath)` (по умолчанию `src/pages`).
2. Для каждого файла вычисляет путь относительно корня.
3. Если `path.basename(file)` подходит под

   ```
   /^(?:usePresenter|presenter)\.tsx?$/
   ```

   и относительный путь не подходит под

   ```
   /(?:^|\/)logic\/(?:usePresenter|presenter)\.ts$/
   ```

   — добавляет диагностику:
   - `file` — относительный путь;
   - `line` не добавляется;
   - `message` — `Презентер должен находиться в logic/presenter.ts или logic/usePresenter.ts.`

## Примеры

Допустимо:

```text
src/pages/first/logic/presenter.ts
src/pages/second/logic/usePresenter.ts
```

Нарушения:

```text
src/pages/first/presenter.ts
src/pages/second/usePresenter.ts
src/pages/third/logic/presenter.tsx
```

## Используемые общие функции

- `getSourceFiles(root, startPath)` — рекурсивный список файлов с поддерживаемыми расширениями.
- `relativePath(root, target)` — POSIX-путь относительно корня.
- `runCheck(...)` — общая обёртка CLI.

## Запуск

```bash
node scripts/architecture/rules/logic-structure/logic-structure.js
```

В общем прогоне: `npm run lint:arch:logic`.
