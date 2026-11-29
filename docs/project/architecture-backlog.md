# Архитектурный бэклог проекта

Замечания по архитектурному соответствию. Разбираем по одному.

- [x] **1. Вынести `UserMenu` из `auth`.** Сейчас Меню и его приватные tasks (`logout`, `endSession`, `cleanStorages`) перенесены в `src/modules/shows-search/user-menu`.
- [x] **2. Убрать нарушения `module-isolation`.** Сделано: `useAppData` остался в `shows-search`, `useUnauthorizedHandler` — в `src/logic`, `restoreSession`/`invalidateSession` — в `src/tasks`; `npm run lint:arch:module-isolation` — 0 нарушений.
- [x] **3. App не должен импортировать приватные tasks фич.** `src/app` больше не импортирует tasks; загрузки перенесены на страницу `shows-search`.
- [x] **4. Убрать двустороннюю связанность `auth` ↔ `shows-search`.** Связанность снята переносом `UserMenu`/`logout`/`cleanStorages` в `shows-search`, `userStorage` — в `src/storages`, общих session-хуков/tasks — в `src/logic`/`src/tasks`.
- [x] **5. Не тащить транспортный `ApiError` в типы результатов tasks.** Результаты tasks используют общий `Error`; `ApiError` остался на уровне API.
- [x] **6. Убрать request-state из стора.** `pendingIds` убран из стора; ожидание хранится локально в `ShowCard` и `FavoriteCard`.
- [x] **7. Проверить `Search.lastSuccessful`.** UI-потребителей нет, подписка сейчас не нужна; поле оставлено.
- [x] **8. Удалить мёртвый count-API.** `favorites.count`, `getFavoritesCount`, `favoritesCount`, `findFavorite` и `BackendApi` удалены; мутации возвращают `null`.
- [ ] **9. Довести домен-агностичность `docs/architecture`.** Убрать примеры `catalog`, `Profile`, «выход = сессия» или пометить их как примеры.
- [ ] **10. Синхронизировать `module-isolation` с документацией пакета.** Когда архитектурные правила будут выноситься в отдельный пакет, правило должно стать настраиваемым (корень модулей, разрешённые общие слои).
