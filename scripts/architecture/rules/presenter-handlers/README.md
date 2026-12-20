# presenter-handlers

## Назначение

Функции-обработчики, которые презентер возвращает во View, должны называться
`onSomeAction` или `handleSomeAction`.

## Область

Проверяются файлы `logic/usePresenter.ts` и `logic/presenter.ts` (в том числе
вложенные пути) в проверяемой области; по умолчанию — `src/routes`.

## Алгоритм

1. Берёт файлы из `getSourceFiles(root, startPath)` и оставляет те, чей путь
   относительно корня подходит под

   ```
   /(?:^|\/)(?:usePresenter|presenter)\.ts$/
   ```
2. Парсит файл.
3. Собирает имена локальных функций:
   - все `FunctionDeclaration` с именем;
   - все `VariableDeclarator` с `Identifier` и инициализатором
     `ArrowFunctionExpression`/`FunctionExpression`.
     Это делается рекурсивно по всему AST, включая вложенные функции.
4. Обходит все `ReturnStatement`, у которых аргумент — `ObjectExpression`.
5. Для каждого свойства объекта типа `ObjectProperty` или `ObjectMethod`:
   - получает имя: `Identifier.name` или `StringLiteral.value`;
   - обработчиком считает `ObjectMethod`, функцию-значение (`ArrowFunctionExpression`
     / `FunctionExpression`) или `Identifier`, ссылающийся на локальную функцию;
   - если имя есть, это обработчик и имя **не** подходит под `/^(?:on|handle)[A-Z]/`,
     добавляет диагностику:
     `Обработчик <name>, возвращаемый во View, должен называться onSomeAction или handleSomeAction.`

Данные (не функции) и свойства, чьё значение — вызов, не проверяются.

## Примеры

Допустимо:

```ts
export function usePresenter() {
	const onSelect = () => {};
	return {
		value: "ready",
		onChange: () => {},
		handleSubmit() {},
		onSelect,
	};
}
```

Нарушения:

```ts
export function presenter() {
	const reset = () => {};
	return {
		reset,
		apply: () => {},
	};
}
```

## Используемые общие функции

- `getSourceFiles`, `parseSourceFile`, `getLine`, `relativePath`, `walkAst`, `runCheck`.

## Запуск

```bash
node scripts/architecture/rules/presenter-handlers/presenter-handlers.js
```

В общем прогоне: `npm run lint:arch:presenter-handlers`.
