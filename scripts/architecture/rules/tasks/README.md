# tasks

## Назначение

Task — обычная JS/TS-функция с одним бизнес-действием. Она не должна быть
React-компонентом, зависеть от UI-библиотек, импортировать презентер/View или
выбрасывать исключения наружу.

## Область

Проверяются файлы, путь которых относительно корня проекта содержит `tasks/`
(включая `logic/tasks/`), кроме файлов в `__test__`. Проверка запускается по `src`.

## Локальные утилиты задачи

Утилита, вынесенная из task и не используемая больше нигде, остаётся рядом с ним в
папке этого task:

```
logic/tasks/fetch-profile/
  index.ts
  normalize-profile.ts
  types.ts
```

Основной task экспортируется из `index.ts`; `normalize-profile.ts` — его внутренняя
деталь. Если утилита нужна другому task или презентеру, она поднимается в общий
`logic/utils`.

Проверяющий скрипт пока не отличает task от такого локального помощника и применяет
ограничения tasks ко всем файлам под `tasks/`, включая помощники: они не должны
импортировать React/UI/презентер/View и выбрасывать исключения.

## Алгоритм

1. Получает файлы из `getSourceFiles(root, startPath)`; `startPath` по умолчанию — `src`.
2. Если относительный путь не подходит под

   ```
   /(?:^|\/)(?:logic\/)?tasks\//
   ```

   или содержит сегмент `__test__` — файл пропускается.
3. Если расширение файла не `.ts` и не `.js` — диагностика без строки:
   `Task должен быть обычной JS/TS-функцией без JSX.`
   (например, `task.tsx`), файл дальше не разбирается.
4. Парсит файл и проверяет каждую ссылку на модуль:
   - `react`, `react/...`, `react-dom`, `react-dom/...`, `@mantine/...` →
     `Task не должен зависеть от React или UI-библиотек.`
   - иначе specifier соответствует `/(?:^|\/)(?:usePresenter|presenter)(?:\/|$)/` →
     `Task не должен импортировать презентер.`
   - иначе specifier соответствует `/(?:^|\/)index(?:\/|$)/` →
     `Task не должен импортировать View.`
5. Затем обходит всё AST и на каждом `ThrowStatement` добавляет
   `Task должен обработать ошибку и вернуть её явно, а не выбрасывать наружу.`
   Диагностика добавляется даже для `throw` внутри `try/catch`.

## Примеры

Допустимо:

```ts
export async function searchShows(query: string) {
	try {
		return { data: await Promise.resolve([query]), error: null };
	} catch (error) {
		return { data: null, error };
	}
}
```

Нарушения: `.tsx`-файл в `tasks/`, импорт `react`, `@mantine/*`, презентера,
`index.tsx` или `throw new Error(...)`.

## Используемые общие функции

- `getSourceFiles`, `parseSourceFile`, `getModuleReferences`, `getLine`,
  `relativePath`, `walkAst`, `runCheck`.

`walkAst` рекурсивно обходит AST-узлы, пропуская служебные ключи `loc`, `start`,
`end`, `range`, `tokens`, `comments`.

## Запуск

```bash
node scripts/architecture/rules/tasks/tasks.js
```

В общем прогоне: `npm run lint:arch:tasks`.
