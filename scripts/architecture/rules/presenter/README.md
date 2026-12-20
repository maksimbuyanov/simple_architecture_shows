# presenter

## Назначение

Компонент (`index.tsx`) должен заниматься только отображением. Подготовка данных
и вычисления должны жить в `usePresenter` / `presenter`, а вспомогательные
функции — не в `index.tsx`.

## Алгоритм верхнего уровня

1. Берёт файлы из `getSourceFiles(root, startPath)` (по умолчанию `src/routes`).
2. Оставляет только `index.tsx` и исключает legacy `src/core/**`
   (`isCoreFile`).
3. Для каждого файла парсит AST, получает top-level объявления компонентов
   (`getComponentDeclarations`). Если в файле объявлен компонент — по каждому
   компоненту ищет «логику» внутри его объявления.
4. Если внутри компонента найдена логика — диагностика на её узле:
   `Логика компонента <Name> должна быть в usePresenter или presenter; условный рендеринг можно оставить в компоненте.`
5. После компонентов, если в файле ещё не было диагностик, ищет top-level
   вспомогательную функцию, не являющуюся компонентом. Если нашёл — одна
   диагностика:
   `Вспомогательную логику из index.tsx нужно перенести в usePresenter или presenter.`
   (если диагностики компонентов уже есть, helper-диагностика не добавляется).

`getComponentDeclarations` считает компонентом top-level:

- `FunctionDeclaration` с именем под `/^[A-Z][A-Za-z0-9]*$/`;
- `VariableDeclaration` с `Identifier` и инициализатором
  `ArrowFunctionExpression`/`FunctionExpression` с таким же именем.
  Объявления берутся из `program.body`; `ExportNamedDeclaration` и
  `ExportDefaultDeclaration` разворачиваются. Возвращается `{ name, declaration,
node }`; для переменных `node` — `VariableDeclarator`, для функций — сама
  `FunctionDeclaration`.

## Поиск логики в компоненте

`findComponentLogic(component)` рекурсивно обходит `component.declaration` с
флагом `isRoot = true` у корня и возвращает первый найденный логический узел
или `null`.

### Что считается «простым» (`isSimpleValue`)

`true`, если узел отсутствует или это:

- `BooleanLiteral`, `Identifier`, `JSXElement`, `JSXFragment`, `NullLiteral`,
  `NumericLiteral`, `StringLiteral`;
- `MemberExpression`/`OptionalMemberExpression`, у которых object и (если
  computed) property простые;
- `ArrayExpression` — все элементы простые;
- `ObjectExpression` — все свойства либо `ObjectProperty` с простым value,
  либо `SpreadElement` с простым argument;
- `TemplateLiteral` — все expressions простые;
- `ParenthesizedExpression`, `TSAsExpression`, `TSNonNullExpression`,
  `TypeCastExpression` — простое expression.

Всё остальное (в том числе `CallExpression`, `BinaryExpression`,
`LogicalExpression`, `ConditionalExpression`) не является простым.

### Что считается вызовом презентера / map

- `isPresenterCall(node)` — call-вызов (`CallExpression` /
  `OptionalCallExpression`) с `callee` — `Identifier` `usePresenter` или
  `presenter`.
- `isMapCall(node)` — call-вызов с `callee` `MemberExpression` /
  `OptionalMemberExpression`, у которого не-computed свойство `map` или
  computed свойство со значением `"map"`.

### Отдельный случай: инлайн-обработчик события

`getInlineHandlerCall(node)` смотрит на `JSXAttribute`, имя которого
`JSXIdentifier` под `/^on[A-Z]/`, берёт `value.expression`. Если это
`ArrowFunctionExpression` и её `body` — call-вызов, возвращает этот вызов.
При обходе компонента такие вызовы складываются в множество
`inlineHandlerCalls` и **не считаются логикой**. Это позволяет писать:

```tsx
<button onChange={() => onSelect(genre, !state)} />;
```

### Критерии логики

При обходе (кроме корня компонента):

- `hasLogicDeclaration` — `VariableDeclaration`, у которой не все
  `declarations` имеют `init` либо простой (`isSimpleValue`), либо вызов
  презентера (`isPresenterCall`).
- `hasLogicCall` — call-вызов, который не `isPresenterCall`, не `isMapCall` и не
  входит в `inlineHandlerCalls`.

Логическим считается узел типа:

- `FunctionDeclaration`;
- любой из `LOGIC_STATEMENTS`: `DoWhileStatement`, `ExpressionStatement`,
  `ForInStatement`, `ForOfStatement`, `ForStatement`, `SwitchStatement`,
  `ThrowStatement`, `TryStatement`, `WhileStatement`;
- `AssignmentExpression`, `NewExpression`, `UpdateExpression`;
- узел, для которого выполнены `hasLogicDeclaration` или `hasLogicCall`.

`IfStatement` в список не входит; условный рендеринг и `return` разрешены.
Отдельное исключение: `ExpressionStatement`, который является только вызовом
`usePresenter()` или `presenter()` (headless-компонент вида
`usePresenter(); return null;`), логикой не считается. Обход прекращается на
первом найденном логическом узле. При обходе пропускаются служебные ключи `loc`,
`start`, `end`, `range`, `tokens`, `comments`.

## Поиск helper-функции

`findTopLevelHelper(sourceFile, components)` идёт по `program.body`:

- разворачивает `ExportNamedDeclaration` / `ExportDefaultDeclaration`;
- возвращает `FunctionDeclaration`, не входящую в список компонентов;
- либо возвращает первый `VariableDeclarator` с инициализатором
  `ArrowFunctionExpression`/`FunctionExpression`, не входящим в список компонентов.

## Примеры

Допустимо:

```tsx
export function Simple({ title }: { title: string }) {
	return (
		<section>
			<h1>{title}</h1>
		</section>
	);
}
```

Допустимо (условный рендеринг, map и inline-проброс события):

```tsx
export function Result({ status, items }: { status: string; items: string[] }) {
	if (status === "pending") return <div>Загрузка</div>;
	return (
		<div>
			{items.map((item) => (
				<span key={item}>{item}</span>
			))}
		</div>
	);
}
```

Нарушения:

```tsx
export function MyComponent(props: { values: string[] }) {
	const isEmpty = props.values.every(Boolean); // вычисление
	return <div>{String(isEmpty)}</div>;
}
```

```tsx
function format(value: string) {
	return value.trim();
} // helper в index.tsx
export function WithHelper(props: { value: string }) {
	return <div>{format(props.value)}</div>;
}
```

## Запуск

```bash
node scripts/architecture/rules/presenter/presenter.js
```

В общем прогоне: `npm run lint:arch:presenter`.
