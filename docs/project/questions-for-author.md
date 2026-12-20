# Вопросы для автора

## 1. Кто должен чистить `favorites` при logout и 401?

Ситуация:

- стор избранного — `src/routes/shows-search/storages/favorites.ts`;
- logout-таска — `src/routes/shows-search/user-menu/logic/tasks/logout.ts`;
- очистка сторов — `src/routes/shows-search/user-menu/logic/tasks/clean-storages.ts` (чистит `userStorage` и `favorites`);
- закрытие сессии на backend — `src/routes/shows-search/user-menu/logic/tasks/end-session.ts`;
- обработчик 401 — `src/features/session/useUnauthorizedHandler.ts`;
- инвалидация только сессии — `src/features/session/tasks/invalidate-session.ts`;
- восстановление сессии на старте приложения — `src/features/session/tasks/restore-session.ts`;
- общий пользователь — `src/features/session/storages/user.ts`;
- загрузка избранного страницы — `src/routes/shows-search/utils/useFavoritesData.ts`;
- запуск сессии/401 на старте — `src/app/App.tsx`.

Сейчас `loadFavoriteIds` вызывается только на странице `shows-search`, `restoreSession` и `onUnauthorized` — на старте приложения. `logout` лежит в `shows-search/user-menu`, `onUnauthorized` — в `src/features/session`.

> Вопрос: если logout-таска (или `onUnauthorized`) находится на общем/app-уровне, должны ли они импортировать сам store `favorites` для очистки — или импортировать публичную таску очистки, которая знает про store?

Контекст правила `page-isolation`: файлы одной страницы не импортируют другую страницу, приватные `logic/tasks` доступны только своему компоненту, `app` не импортирует приватные tasks страниц.

Варианты:

- **A.** Импортировать стор напрямую — просто, но стор становится частью контракта сквозного сценария, а не страница-владелец.
- **B.** Импортировать публичную task очистки (например, поднятую в `tasks/` страницы) — сохраняет инкапсуляцию, но нужно решить, где она живёт.
- **C.** App-level реестр cleanup-портов: владелец стора регистрирует очистку, session-end вызывает реестр; импортов между фичами нет, но появляется регистрация.
- **D.** Держать logout/onUnauthorized в `shows-search` (текущий вариант для logout) — работает, пока нет других страниц с logout/401.

Вопрос: какой вариант считается правильным по архитектуре курса и где должен жить такой cleanup?

## Решение

Вариант **C** (реестр очисток) был реализован, но затем заменён более простым
решением: снимок избранного принадлежит странице каталога. `useFavoritesData`
загружает его при появлении пользователя и очищает задачей `clearFavorites`:

- при размонтировании страницы — в простом `useEffect`;
- при выходе пользователя в гостя (в том числе после 401).

`logout` дополнительно очищает снимок сразу через `cleanStorages`, потому что
по продуктовому решению остаётся на текущей странице. `invalidateSession`
больше не знает о сторах фич, `SessionCleanupRegistry` удалён: импортов между
фичами нет, и регистрация очисток не нужна.
