---
paths: ["src/routes/**"]
ids: ["page-isolation", "page-roots", "import-paths", "child-internals", "logic-isolation"]
---
## Границы компонентов

- Не импортируй соседние страницы. Композицию оставь в app.
- У прямых детей и соседей используй только публичный вход. Прямой импорт внука запрещён. Общие components, tasks, utils и storages предков доступны потомкам.
- В приватный logic извне входит только собственный index.tsx относительным путём.
- Для зависимостей за пределами страницы проверь sharedRoots и pageRoots в scripts/architecture/rules/level/page-imports.js. Другие страницы запрещены независимо от списка.
- Внутри своего уровня разрешены относительные пути. Из logic/usePresenter.ts допустимы ../types, ./tasks/... и ./utils/.... View импортирует свои ресурсы и прямых детей относительным путём независимо от их имён. Для ресурсов предков и общих модулей используй ~/. Прямой импорт задач из View запрещён.
- Не импортируй backend, включая backend/contract. Типы импортируй через import type из ~/libs/backend-client/types, значения — из ~/libs/backend-client.
