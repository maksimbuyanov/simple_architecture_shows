# Backend проекта: Service Worker, контракт, хранение

В `src/backend/` живёт псевдо-backend: вся бизнес-логика и доступ к данным.
UI о нём ничего не знает напрямую — общение только через контракт.

## Структура

```
backend/
  contract/    — контракт данных: сущности, конверт сообщений, интерфейс для UI
  tvmaze/      — клиент TVmaze API, единственная точка выхода наружу
  repository/  — IndexedDB как «база данных» (таблицы cache и favorites)
  service/     — бизнес-логика: авторизация, пагинация, фильтрация, избранное
  router/      — роутер команд (какие операции существуют)
  sw.ts        — точка входа Service Worker
```

## Правила слоёв

- Направление зависимостей: `sw → router → service → repository / tvmaze → contract`.
- UI не импортирует ничего из `backend/`, кроме `contract/`.
- TVmaze API вызывается только из Service Worker (слой `tvmaze/`).
- IndexedDB трогают только репозитории (слой `repository/`).
- Аутентификация и проверка прав — в `service/auth-service`; гость не может писать в избранное даже в обход UI.

## Контракт и транспорт

Обмен со страницей повторяет форму HTTP запрос/ответ: команда + параметры → результат
(`BackendRequest` / `BackendResponse` в `contract/messages.ts`).
Переход на настоящий backend — замена транспорта (postMessage → fetch), контракт не меняется.

Типизированные ошибки (`BackendError` в `contract/errors.ts`) несут код:
`BAD_REQUEST`, `UNAUTHORIZED`, `UNKNOWN_COMMAND`, `INTERNAL`. Роутер сохраняет
код в ответе, клиент прокидывает его в `BackendResult`.

Операции (`ShowsBackendApi` / `AuthBackendApi` в `contract/api.ts`):

| Команда | Параметры | Результат |
|---|---|---|
| `shows.list` | query, жанры, страница | список шоу + данные пагинации |
| `genres.list` | query | уникальные жанры полной выдачи, в порядке первого появления |
| `favorites.add` | id шоу (данные backend берёт из своего кеша) | — |
| `favorites.delete` | id шоу | — |
| `favorites.list` | — | массив избранных шоу |
| `auth.login` | email | пользователь + id сессии |
| `auth.restore` | id сессии | текущий пользователь; иначе `UNAUTHORIZED` |
| `auth.logout` | id сессии | — |

## Сессия и права

- Сессия живёт в памяти Service Worker: `{ id, user, expiresAt }`, TTL — 7 дней.
- Хранение сессий в памяти — осознанное ограничение (без IndexedDB): при остановке/перезапуске Service Worker сессия теряется, `auth.restore` отклоняет валидный `sessionId` из `localStorage`, а TTL фактически ограничен жизнью воркера. Хранится одна сессия (`currentSession`), общая для всех вкладок.
- `auth.login` нормализует email (`trim` + lowercase), валидирует формат (`BAD_REQUEST`) и создаёт новую сессию, заменяя предыдущую.
- `auth.restore` принимает id сессии: активная сессия возвращает пользователя, отсутствующая/чужая/истёкшая — `UNAUTHORIZED`.
- `auth.logout` закрывает сессию, только если передан её id; чужая сессия не затрагивается.
- Операции с избранным вызывают `requireEmail()`: без активной сессии — `UNAUTHORIZED`.
- Клиент хранит id сессии в `localStorage`; при `UNAUTHORIZED` от `restore` удаляет его и работает гостем, при временной ошибке — сохраняет id и остаётся гостем.

## Хранилище (IndexedDB)

Схема спроектирована как будущие таблицы серверной БД:

- `cache` — ключ запроса → данные + метка времени, TTL 5 минут;
- `favorites` — `(email, id шоу)` → данные шоу + дата добавления. У каждого пользователя свой набор; по `email` построен индекс, избранное читается через `index.getAll(IDBKeyRange.only(email))`.

Версия схемы — 3. При апгрейде с v1 старые глобальные записи `favorites` удаляются
(у них нет владельца, переносить их некуда). Пересоздание store выполняется только
при `oldVersion < 2`; при `oldVersion < 3` добавляется недостающий индекс по `email`
(в первой v2 его не было), существующие персональные записи сохраняются — так уже
установленные базы не падают на `index("email")`. При открытии БД обрабатываются
`onblocked` и `versionchange`.

## Сборка

- `npm run build:sw` — собрать Service Worker в `public/sw.js` (отдельный бандл, `vite.sw.config.ts`);
- `npm run dev:sw` — то же в watch-режиме;
- `npm run build` собирает SW первым, чтобы он попал в `dist`.
