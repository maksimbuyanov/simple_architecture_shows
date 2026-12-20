# Backend проекта: Service Worker, контракт, хранение

В `backend/` живёт псевдо-backend: вся бизнес-логика и доступ к данным.
Точка входа `backend/sw.ts` собирается командой `npm run build:sw` в `public/sw.js`. Для пересборки при изменениях используйте `npm run dev:sw`.

Из фронтенда только `src/libs/backend-client/` импортирует файлы `backend/contract/`. Продуктовый код получает типы через `~/libs/backend-client/types`, а значения и операции через `~/libs/backend-client`.

## Структура

```
backend/
  contract/    — контракт данных: сущности, конверт сообщений, интерфейс для UI
  tmdb/        — клиент TMDB API, единственная точка выхода наружу
  repository/  — IndexedDB как «база данных» (таблицы cache, favorites, flags, sessions, events)
  service/     — бизнес-логика: авторизация, пагинация, фильтрация, избранное, флаги, аналитика
  router/      — роутер команд (какие операции существуют)
  broadcast.ts — рассылка push-сообщений всем открытым вкладкам
  sw.ts        — точка входа Service Worker
```

## Правила слоёв

- Направление зависимостей: `sw → router → service → repository / tmdb → contract`.
- UI не импортирует ничего из `backend/`, кроме `contract/`.
- TMDB API вызывается только из Service Worker (слой `tmdb/`).
- IndexedDB трогают только репозитории (слой `repository/`).
- Аутентификация и проверка прав — в `service/auth-service`; гость не может писать в избранное даже в обход UI.

## TMDB API

Единственный внешний источник данных — `https://api.themoviedb.org/3`. Нужен бесплатный
ключ аккаунта TMDB: положите `VITE_TMDB_API_KEY=<key>` в `.env.local` (файл в `.gitignore`)
и пересоберите Service Worker (`npm run dev:sw` / `npm run build`). Ключ подставляется
клиентом в query-параметр `api_key` каждого запроса.

Используем четыре запроса:

- `GET /discover/tv?sort_by=popularity.desc&page=N` — каталог (режим browse), по 20 шоу на страницу;
- `GET /search/tv?query=<query>&page=N` — поиск по названию с нативной пагинацией (по 20 на страницу);
- `GET /tv/{id}` — детальные данные шоу (со статусом), когда его нет в кеше — например, для избранного;
- `GET /genre/tv/list` — справочник жанров `id → название`.

В выдаче search/discover жанры приходят как `genre_ids` — клиент переводит их в названия
через справочник `/genre/tv/list`, чтобы UI оперировал названиями (как раньше с TVmaze).
Размер страницы у TMDB фиксированный (20), поэтому Service Worker вырезает из него окно
нужного `pageSize` (12), а общее число результатов берёт из `total_results` — пагинация точная.

Поиск без жанров идёт нативной пагинацией TMDB. Поиск с жанровым фильтром и подбор жанров
перебирают первые 25 страниц выдачи (`MAX_SEARCH_PAGES`) и фильтруют «нашими силами» —
это осознанное ограничение против сотен запросов на «широких» запросах.

Ответы кэшируются в IndexedDB (`cache`) на 5 минут под ключами `tmdb:discover:<N>`,
`tmdb:search:<query>:<N>`, `tmdb:search-all:<query>`, `tmdb:genre-names` и `tmdb:show:<id>`.

## Контракт и транспорт

Обмен со страницей повторяет форму HTTP запрос/ответ: команда + параметры → результат
(`BackendRequest` / `BackendResponse` в `contract/messages.ts`).
Переход на настоящий backend — замена транспорта (postMessage → fetch), контракт не меняется.

Типизированные ошибки (`BackendError` в `contract/errors.ts`) несут код:
`BAD_REQUEST`, `UNAUTHORIZED`, `UNKNOWN_COMMAND`, `INTERNAL`. Роутер сохраняет
код в ответе, клиент прокидывает его в `BackendResult`.

Операции (`ShowsBackendApi` / `AuthBackendApi` / `AnalyticsBackendApi` в `contract/api.ts`):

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
| `flags.list` | — | публичные флаги текущей аудитории: `{ name, value }`, без options |
| `flags.settings` | — | настройки для админки: options и значения обеих аудиторий; не-админу — `UNAUTHORIZED` |
| `flags.set` | имя флага, значение, аудитория | обновлённая настройка; не-админу — `UNAUTHORIZED` |
| `analytics.track` | пачка событий (не больше 500) | —; анонимно, без сессии |
| `analytics.users` | — | сводки по группам: авторизованные по email, анонимные по `browserId`; только админ |
| `analytics.events` | `groupKey` | история одной группы хронологически; только админ |
| `analytics.queryEvents` | `action`, `userId`, `browserId`, `tabId`, `from`, `to`, `order` | общий список событий; только админ |
| `analytics.stats` | — | агрегаты по действиям: за 24 часа и среднее в день за 7 суток; только админ |

## Сессия и права

- Сессия хранится в IndexedDB (`sessions`): `{ id, user, expiresAt }`, TTL — 7 дней. Запись переживает перезапуск Service Worker и перезагрузку страницы; хранится одна текущая сессия, общая для всех вкладок.
- Истёкшая сессия удаляется при `restore`/получении текущего пользователя.
- `auth.login` нормализует email (`trim` + lowercase), валидирует формат (`BAD_REQUEST`) и создаёт новую сессию, заменяя предыдущую.
- `auth.restore` принимает id сессии: активная сессия возвращает пользователя, отсутствующая/чужая/истёкшая — `UNAUTHORIZED`.
- `auth.logout` закрывает сессию, только если передан её id; чужая сессия не затрагивается.
- Операции с избранным вызывают `requireEmail()`: без активной сессии — `UNAUTHORIZED`.
- Клиент хранит id сессии в `localStorage`; при `UNAUTHORIZED` от `restore` удаляет его и работает гостем, при временной ошибке — сохраняет id и остаётся гостем.

## Фича-флаги

- Реестр настраиваемых флагов — `service/feature-flags-service.ts`. Сейчас два флага: `shows.cardStyle` (`classic` | `poster`) и `shows.favoritesOptimistic` (`off` | `on`, по умолчанию `off`).
- Значения задаются по аудиториям: `authenticated` (авторизованные) и `guest` (гости), и хранятся в IndexedDB (`flags`), поэтому переживают перезапуск Service Worker и общие для всех вкладок.
- `flags.list` — публичное состояние для текущей аудитории: только `{ name, value }`, без options. Клиент вычитывает флаги через `useFeatureFlagSync` при смене пользователя (вход, restore, logout, 401); `loadedFor` предотвращает повторный запрос.
- `flags.settings` — только админ: options и значения обеих аудиторий для страницы настроек.
- `admin.isAdmin` — вычисляемый read-only флаг для авторизованных (`true` только для `administra@tor.ru`); в настройки не входит.
- `User` содержит только `email`; `editFlags` на клиент не приходит и из UI не переключается.
- `flags.set` принимает `{ name, value, group }`, проверяет, что флаг существует, значение входит в `options`, а группа известна; сохраняет значение в IndexedDB и возвращает обновлённую настройку.
- После смены `sw.ts` рассылает всем вкладкам `{ type: "featureFlag", name, value, group }`. Клиент применяет событие, только если `group` совпадает с его текущей аудиторией.

## Аналитика

- События собирает клиентский модуль `libs/analytics` и отправляет пачками (раз в 3 секунды) командой `analytics.track`. Мета события: `id`, `userId` (email или `null`), `browserId` (стабильный id браузера), `tabId`, `tabVersion`, `occurredAt`, `action`, `data`.
- События хранятся в таблице `events` (ключ — `id`, индекс по `groupKey`). `groupKey`: `user:<email>` для авторизованных, `anonymous:<browserId>` для анонимов.
- `analytics.track` анонимен и не требует сессии; `analytics.users`, `analytics.events`, `analytics.queryEvents` и `analytics.stats` доступны только администратору (`administra@tor.ru`) и иначе отвечают `UNAUTHORIZED`.
- `analytics.track` не участвует в общем обработчике 401: отказ аналитики не должен разлогинивать пользователя.
- `analytics.queryEvents` фильтрует по действию, email, `browserId` и `tabId` (по префиксу, т.к. в UI id показываются сокращёнными), диапазону `occurredAt` и сортирует по дате.
- `analytics.stats` считает по типам действий количество за последние 24 часа и среднее в день за последние 7 суток.
- Миграции: v6 → v7 добавила `events`, v7 → v8 переименовала в сохранённых событиях поле `anonymousId` в `browserId`.

## Хранилище (IndexedDB)

Схема спроектирована как будущие таблицы серверной БД:

- `cache` — ключ запроса → данные + метка времени, TTL 5 минут;
- `favorites` — `(email, id шоу)` → данные шоу + дата добавления. У каждого пользователя свой набор; по `email` построен индекс, избранное читается через `index.getAll(IDBKeyRange.only(email))`.
- `flags` — имя флага → значения по аудиториям (`authenticated`, `guest`);
- `sessions` — текущая серверная сессия под фиксированным ключом: `id`, `user`, `expiresAt`;
- `events` — аналитические события: ключ — `id`, индекс по `groupKey`, поля `userId`, `browserId`, `tabId`, `tabVersion`, `occurredAt`, `action`, `data`.

Версия схемы — 8. При апгрейде с v1 старые глобальные записи `favorites` удаляются
(у них нет владельца, переносить их некуда). Пересоздание store выполняется только
при `oldVersion < 2`; при `oldVersion < 3` добавляется недостающий индекс по `email`
(в первой v2 его не было) — так уже установленные базы не падают на `index("email")`.
При `oldVersion < 4` добавляется таблица `flags`. При `oldVersion < 5` избранное
сбрасывается: id TVmaze и TMDB несовместимы, старые записи могли прилипнуть к чужим
шоу с тем же id. При `oldVersion < 6` добавляется таблица `sessions`; уже
сохранённые данные при этом не сбрасываются. При `oldVersion < 7` добавляется таблица
`events`, при `oldVersion < 8` в сохранённых событиях поле `anonymousId`
переименовывается в `browserId`. При открытии БД обрабатываются `onblocked` и
`versionchange`.

## Сборка

- `npm run build:sw` — собрать Service Worker в `public/sw.js` (отдельный бандл, `vite.sw.config.ts`);
- `npm run dev:sw` — то же в watch-режиме;
- `npm run build` собирает SW первым, чтобы он попал в `dist`.
