# component-structure

## Назначение

UI-компонент должен жить в отдельной папке в файле `index.tsx`, а в одном файле
не должно быть объявлено больше одного компонента.

## Алгоритм

1. Берёт файлы из `getSourceFiles(root, startPath)` (по умолчанию `src/routes`).
2. Оставляет только файлы с расширением `.tsx`.
3. Исключает файлы, которые `isCoreFile(root, file)` считает legacy `src/core`:
   путь относительно `src` равен `core` или начинается с `core/`.
4. Для каждого файла:
   - `src/main.tsx` пропускается;
   - путь с сегментом `__test__` пропускается;
   - если имя файла не `index.tsx` — ошибка
     `UI-компонент должен находиться в index.tsx внутри отдельной папки.`
     (без номера строки), файл дальше не разбирается;
   - иначе файл парсится, из него берутся объявления компонентов
     (`getComponentDeclarations`), все компоненты кроме первого дают ошибку:
     `В папке объявлено больше одного UI-компонента; вынесите <Name> в отдельную папку.`
     с номером строки объявления.

Компонентом здесь считается:

- `FunctionDeclaration` с именем, подходящим под `/^[A-Z][A-Za-z0-9]*$/`;
- `const Name = () => …` / `const Name = function () {…}`, где имя тоже начинается с заглавной буквы.

Объявления внутри функций и вложенных объектов не считаются.

## Примеры

Допустимо:

```tsx
// src/routes/my-component/index.tsx
export function MyComponent() {
	return <div />;
}
```

Нарушение по имени файла:

```tsx
// src/routes/my-component/MyComponent.tsx
```

Нарушение по нескольким компонентам:

```tsx
// src/routes/parent/index.tsx
export function Parent() {
	return <Child />;
}
function Child() {
	return <div />;
}
```

## Используемые общие функции

- `getSourceFiles` — обход файлов.
- `isCoreFile` — исключение `src/core/**`.
- `parseSourceFile` — Babel-парсер TypeScript/JSX с декораторами.
- `getComponentDeclarations` — поиск компонентов только в top-level `program.body`.
- `getLine`, `relativePath`, `runCheck`.

## Запуск

```bash
node scripts/architecture/rules/component-structure/component-structure.js
```

В общем прогоне: `npm run lint:arch:components`.
