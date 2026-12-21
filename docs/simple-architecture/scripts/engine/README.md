# Анализ исходников

1. [scan.js](scan.js) собирает файлы и определяет границы modules и flows.
2. [parse.js](parse.js) извлекает импорты и номера строк без выполнения кода.
3. [tree.js](tree.js) определяет владельца файла и слой каждого импорта.
4. [analyze.js](analyze.js) запускает [проверки](../layers.js) и собирает отчёт. Например, для импорта `../logic/presenter` из дочернего component проверка logic укажет на доступ к приватному presenter родителя.

**Что скрипт видит.** Обычные импорты, реэкспорты, `require("./file")`, `require.resolve("./file")`, `type X = import("./file").X` и `import("./file")` в JS и TS, включая JSX и TSX. Путь `import(prefix + name)` станет известен только во время выполнения. Скрипт отмечает вычисляемый путь для ручной проверки. [styles.js](styles.js) распознаёт статические @import и composes from в CSS. [graph.js](graph.js) готовит полный граф без AST. [effects.js](effects.js) проверяет типовые вызовы и запись данных. [Границы анализа](../coverage.md). Файлы `*.test.*` и `*.spec.*`, папки `__test__` и `__tests__`, скрытые файлы, объявления типов `*.d.ts`, символьные ссылки и node_modules пропускаются.

**Если имена отличаются.** В [настройках проекта](../README.md) поле `source` задаёт папку исходников, `pageFolders` — список папок экранов. Для проекта на JavaScript с JSX можно указать `"view": "index.jsx"` для components и `"entry": "index.js"` для libs и flows.

**Если добавляете проверку.** Начните с примера правильного и ошибочного кода в [тесте](../tasks/check.test.js). Добавьте свои `check.js` и README рядом. В [layers.js](../layers.js) зарегистрируйте проверку. Функция `match` выбирает файлы, `check` проверяет один файл, `finish` видит все связи проекта.

[Примеры из документации](examples.test.js) · [Тесты экспорта](output.test.js) · [Тесты настроек](config.test.js) · [Тесты обхода](engine.test.js) · [Несколько слоёв вместе](combined.test.js) · [Временный проект для теста](fixtures.js)
