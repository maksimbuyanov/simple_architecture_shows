:house: Homework #5 — Analytics Module

План реализации модуля аналитики: сбор событий на фронте, агрегатор (батч-отправка каждые 3 секунды), хранение на backend и страница просмотра аналитики.

Этот документ — чертёж, на который опираются независимые агенты:
- **агент backend** — контракт + репозиторий + сервис + роутер/SW;
- **агент страницы** — только `src/routes/analytics` (по описанию из §6);
- **агент точек трекинга** — проставляет вызовы `track(...)` по таблице из §5.

Агрегатор на фронте (`libs/analytics`) и контракт — общая часть, на которую опираются все трое, поэтому они описаны первой и наиболее детально.

---

## 0. Границы и ключевые решения

- **Анонимы**: получают стабильный `browserId` (UUID браузера в `localStorage`); `tabId`/`tabVersion` дополнительно отличают одного анонима от другого и показывают его сессии.
- **Доступ к странице аналитики**: только администратор `administra@tor.ru` (как `/flags`). Защита — на backend, а не только в UI.
- **Транспорт**: события уходят через существующий `backendClient` (postMessage в Service Worker). Переход на HTTP-backend останется заменой транспорта, а не архитектуры.

## 1. Модель события

Каждое событие — единая структура:

```ts
// src/backend/contract/entities.ts
export interface AnalyticsEvent {
  id: string;                       // UUID события — дедупликация при повторной отправке
  userId: string | null;            // нормализованный email; null — аноним
  browserId: string;              // стабильный id браузера (localStorage), всегда заполнен
  tabId: string;                    // UUID вкладки (sessionStorage)
  tabVersion: number;               // инкремент при каждой перезагрузке вкладки
  occurredAt: number;               // «время пользователя» — epoch ms на клиенте
  action: AnalyticsAction;          // тип действия (строковый union, §5)
  data?: Record<string, unknown>;   // свободные данные события
}
```

Правила генерации meta (вся генерация — в `libs/analytics`, см. §2):

- `id` — `crypto.randomUUID()` на каждое событие.
- `browserId` — UUID, создаётся один раз и хранится в `localStorage` (ключ `analytics.browserId`). Переживает перезагрузки и закрытие браузера → отличает одного анонима от другого.
- `tabId` — UUID в `sessionStorage` (ключ `analytics.tabId`); создаётся при первом обращении. `sessionStorage` живёт в рамках одной вкладки и переживает F5 → это и есть «вкладка».
- `tabVersion` — читается из `sessionStorage` (`analytics.tabVersion`, по умолчанию 0), увеличивается на 1 при каждом старте вкладки и записывается обратно. Отличает «одну и ту же вкладку до/после обновления».
- `userId` — берётся из текущего пользователя в момент события: `userStorage.user?.email ?? null`.
- `occurredAt` — `Date.now()` в момент `track`.

Ключ группировки вычисляет **backend** при записи, а не клиент:

- авторизованный → `user:<email>`;
- аноним → `anonymous:<browserId>`.

## 2. Клиент: `src/libs/analytics`

Новый модуль-библиотека (по образцу `libs/feature-flags`). Сам агрегатор и есть его ядро.

```
src/libs/analytics/
  index.ts                    — публичный API: track, configureAnalytics
  core/
    build-event.ts            — собирает AnalyticsEvent (id + meta + action + data)
    tab-identity.ts           — tabId/tabVersion/browserId (sessionStorage + localStorage)
    event-buffer.ts           — очередь в памяти: push/drain, лимит
    flusher.ts                — таймер 3с + pagehide/visibilitychange + retry
  adapters/
    track.ts                  — track(action, data?) — то, что зовут презентеры
    configure-analytics.ts    — инъекция getUser (lib не знает про userStorage)
```

Поведение:

- **`track(action, data?)`** — собирает событие (`build-event`) и кладёт в буфер. Это единственная точка, которую вызывают из кода: «каждое действие просто пушит событие в массив».
- **Буфер** — обычный массив в памяти модуля. Лимит, например, 1000 событий; при переполнении дропаем самые старые (сохраняем свежий сценарий).
- **Флашер** — `setInterval(3000)`: если буфер непуст, забирает всю пачку и шлёт `backendClient.trackEvents(events)`.
  - успех → удаляем отправленные из буфера;
  - ошибка (SW недоступен, INTERNAL) → оставляем в буфере, повторим через 3с;
  - дополнительно best-effort flush на `pagehide`/`visibilitychange→hidden` (ограничение: транспорт — `postMessage` в SW, поэтому на закрытие вкладки пачка может не успеть; основной механизм — таймер).
- **`configureAnalytics({ getUser })`** — регистрирует резолвер `getUser: () => string | null`. Вызывается один раз на старте (`app`), передаёт `() => userStorage.user?.email ?? null`. Это повторяет конвенцию `libs/feature-flags` («пользователя передаёт приложение — lib не знает про userStorage»): `libs/analytics` **не импортирует** `src/storages`.
- **Инициализация идемпотентна** (флаг-гард), чтобы React StrictMode не задвоил таймер. Размещается в `app` (например, `src/logic/useAnalytics` или в `app/logic/usePresenter`), рядом с регистрацией `setUnauthorizedHandler`.

Зависимость к `backendClient`: `libs/analytics` импортирует `~/libs/backend-client` через его `index.ts` (разрешено: lib → lib). `sessionStorage`/`localStorage` использует внутри `core` (ядро имеет право оборачивать браузерные API); для `browserId` можно переиспользовать готовый `PersistStorage` из `libs/persist-storage`.

## 3. Контракт backend

Добавляем в три файла, не меняя существующие команды.

`entities.ts` (дополнение к §1):

```ts
export interface TrackEventsParams { events: AnalyticsEvent[]; }

export interface AnalyticsUserSummary {
  groupKey: string;            // "user:<email>" | "anonymous:<browserId>"
  kind: "authenticated" | "anonymous";
  email: string | null;        // null у анонима
  browserId: string | null;
  eventCount: number;
  firstActivityAt: number;
  lastActivityAt: number;
  sessionCount: number;        // число уникальных tabId
}

export interface GetUserEventsParams { groupKey: string; }
```

`messages.ts`:

```ts
BackendCommands = {
  ...существующие,
  trackEvents:          "analytics.track",
  listAnalyticsUsers:   "analytics.users",
  listAnalyticsEvents:  "analytics.events",
}

CommandPayloadMap = {
  ...,
  "analytics.track":  { params: TrackEventsParams;   result: null },
  "analytics.users":  { params: undefined;           result: AnalyticsUserSummary[] },
  "analytics.events": { params: GetUserEventsParams; result: AnalyticsEvent[] },
}
```

`api.ts` — новый интерфейс:

```ts
export interface AnalyticsBackendApi {
  trackEvents(params: TrackEventsParams): Promise<void>;
  listAnalyticsUsers(): Promise<AnalyticsUserSummary[]>;
  listAnalyticsEvents(params: GetUserEventsParams): Promise<AnalyticsEvent[]>;
}
```

`backendClient` — три метода, реализующие этот интерфейс через существующий `call(...)`. `analytics.track` анонимен и не требует сессии, поэтому не должен попадать под обработчик 401.

## 4. Backend (реализует отдельный агент)

Слой — строго по образцу избранного/флагов: `repository → service → router/sw`.

**Репозиторий** `src/backend/repository/analytics-repository.ts`:

- новая таблица IndexedDB `STORE_EVENTS = "events"`, `keyPath: "id"`, индекс по `groupKey` (и по `occurredAt` при желании);
- `putEvents(events)` — батч-запись (идемпотентно по `id`);
- `getAllEvents()` / `getEventsByGroup(groupKey)` — сортировка по `occurredAt` возрастанию;
- `DB_VERSION` 6 → 7 в `database.ts`, миграция добавляет `events`, комментарий обновляется.

**Сервис** `src/backend/service/analytics-service.ts`:

- `trackEvents(params)` — валидация батча (непустой, у каждого `id`/`action`/`occurredAt`, лимит размера пачки), запись. Ответ `null`.
- `listAnalyticsUsers()` — **только администратор** (reuse паттерна `requireAdmin` из `feature-flags-service`: `BackendError("UNAUTHORIZED", ...)`). Агрегирует события по `groupKey`: `kind`, `email`/`browserId`, счётчики, `firstActivityAt`/`lastActivityAt`, число уникальных `tabId`. Сортировка: по `lastActivityAt` убыванию; анонимы и авторизованные в одном списке (различаются `kind`).
- `listAnalyticsEvents(params)` — тоже только админ; возвращает события одной группы хронологически.

**Роутер/SW**: добавить три обработчика в `sw.ts` (тип `RouterHandlers` требует handler на каждую команду — компиляция не пройдёт, пока не добавим).

Защита — на backend, а не только в UI (§6): `analytics.users`/`analytics.events` отвечают `UNAUTHORIZED` не-админу.

## 5. Точки сбора событий (таксономия + где track)

`AnalyticsAction` — строковый union (camelCase, прошедшее время). Рекомендованный стартовый набор; агент трекинга может расширять. «★» — пресет основных действий для статистики (§7).

| Действие | `action` | `data` | Где вызывать `track` |
|---|---|---|---|
| Открытие страницы | `pageView` | `{ path, title }` | `useEffect` в `usePresenter` каждой страницы (`/`, `/login`, `/flags`, `/analytics`) |
| Выполнен поиск ★ | `searchExecuted` | `{ query, page, totalItems }` | `logic/useSearchActions` после запуска поиска |
| Уточнение после пустой выдачи (запрос пропущен) | `searchSkipped` | `{ query }` | `logic/useDebounceSearch` при пропуске запроса |
| Поиск очищен | `searchCleared` | `{}` | там же, при очистке |
| Применён жанр | `genreApplied` | `{ genre }` | `genre-chips/logic/usePresenter` после apply/change |
| Снят жанр | `genreRemoved` | `{ genre }` | там же |
| Сброшены жанры | `genresCleared` | `{}` | там же |
| Смена страницы | `pageChanged` | `{ from, to }` | `usePresenter`/`useSearchActions` на `onPageChange` |
| Добавлен в избранное ★ | `favoriteAdded` | `{ showId }` | `favorites-button/logic/usePresenter` после toggle |
| Убран из избранного ★ | `favoriteRemoved` | `{ showId }` | там же |
| Открыта панель избранного | `favoritesOpened` | `{}` | `favorites-button/logic/usePresenter` |
| Успешный вход ★ | `loginSucceeded` | `{ email }` | `auth/logic/usePresenter` после `login` |
| Ошибка входа | `loginFailed` | `{}` | там же |
| Выход ★ | `logout` | `{}` | `user-menu/logic/usePresenter` после `logout` |
| Восстановлена сессия | `sessionRestored` | `{}` | `app`-bootstrap после `restoreSession` |
| Изменён флаг | `flagChanged` | `{ name, group, value }` | `flags/logic/usePresenter` |
| Флаги сохранены | `flagsSaved` | `{ changedCount }` | там же |
| Флаги сброшены | `flagsReset` | `{}` | там же |
| Показана ошибка | `errorShown` | `{ title, message }` | `libs/notifications` (`showError`) |
| Необработанная ошибка | `uncaughtError` | `{ source, message }` | глобальный перехватчик (window / unhandledrejection / React) |

Правило размещения: **track — в презентерах/логике, после вызова task**; tasks остаются чистыми и тестируемыми. Данные в `data` — минимальны и не содержат ничего чувствительного (email уже является идентификатором, отдельно его не дублируем сверх `userId`).

## 6. Страница аналитики (описание для другого агента)

Маршрут `/analytics`, в `src/routes/analytics`. Доступ только админу: гейт как в `useCanEditFlags` (читаем `admin.isAdmin` + `userStorage.useUser()`), а если не админ — заглушка «Нет доступа» + кнопка «← К каталогу» (по образцу `flags/index.tsx`). Реальная защита — на backend (§4).

Структура (без сложной графики, Mantine-компоненты из `libs/ui`):

1. **Список пользователей** — две секции:
   - «Авторизованные» — строки по `email`: имя, число событий, время последней активности, число сессий.
   - «Анонимные пользователи» — строки по `browserId` (подпись вида «Аноним · a1b2c3d4»): те же метрики.
   - Клик по строке → переход к истории этого пользователя (state в презентере или отдельный подвид; без нового роута не обязательно).

2. **История действий выбранного пользователя** — хронологический список (Timeline/List, на выбор агента страницы):
   - каждый элемент: время (`occurredAt` в человеческом виде, локальный часовой пояс), человекочитаемая подпись действия (словарь `action → label`), раскрытые `data`;
   - опционально — группировка по сессии (`tabId` / «вкладка №, версия №»), чтобы видеть сквозной сценарий и переходы «до/после обновления вкладки»;
   - пустое состояние «Событий нет».

3. **Статистика по основным действиям** — пресет (§7), простые счётчики/таблица: сколько поисков, добавлений в избранное, входов, выходов, просмотров страниц. Достаточно подсчитать по пришедшим событиям на клиенте (для выбранного пользователя или по всем).

Данные страница берёт из `backendClient.listAnalyticsUsers()` и `backendClient.listAnalyticsEvents({ groupKey })`; загрузка/ошибки/тосты — в презентере, как в `flags`.

## 7. Пресет основных действий (статистика)

Фиксированный список «★» из §5:

`searchExecuted`, `favoriteAdded`, `favoriteRemoved`, `loginSucceeded`, `logout`, `pageView`.

Настройка состава «основных действий» сейчас не делаем (позже можно добавить флаг/реестр); пресет — хардкод в презентере страницы. Статистика — счётчики по `action`, без графиков.

## 8. Проверки и тесты

- unit (vitest): `build-event` (meta/идемпотентность tabVersion), `event-buffer` (лимит/drain), `flusher` (таймер/retry/повторная отправка при ошибке), `analytics-repository` (запись/чтение/агрегация), `analytics-service` (валидация, admin-gate, группировка).
- архитектурные линтеры: `npm run lint:arch` (особенно `libs`, `utils`, `page-isolation`, `child-internals`, `import-paths`, `import-groups`) и `biome`.
- ручная проверка сценария: гость → поиск → жанр → пагинация → открыть избранное (заблокировано) → логин → избранное → логаут; затем под `administra@tor.ru` открыть `/analytics` и увидеть: авторизованных (админ) + анонимов (отдельно), клик → хронология, счётчики пресета. Проверить, что события «переживают» перезагрузку вкладки (`tabVersion` растёт, `tabId` тот же).

## 9. Рекомендации/риски

- События за последние <3с могут теряться при закрытии вкладки (транспорт — `postMessage`). Для домашки приемлемо; pagehide-flush — best-effort.
- Буфер живёт только в памяти одной вкладки: перезагрузка сбрасывает неотправленное. Оставляем как есть (простота), не добавляем персист буфера.
- `analytics.track` не ограничен по размеру пачки — ставим лимит на backend (например, ≤500 событий за вызов) с `BAD_REQUEST`.
- `data` — `Record<string, unknown>`; агент трекинга не кладёт туда лишние персональные данные сверх того, что уже есть в `userId`.

## 10. Порядок реализации

1. Контракт (`entities/messages/api`) + типы `AnalyticsAction`.
2. `libs/analytics` (core + adapters + bootstrap в `app`) — ядро агрегатора.
3. Backend: репозиторий + миграция БД + сервис + `sw.ts`.
4. Точки трекинга по §5.
5. Страница `/analytics` по §6 + статистика §7.
6. Тесты и линтеры.

## 11. Задачи со звёздочкой

Необязательное задание; можно делать отдельными коммитами.

- [ ] **Послойный линтер архитектуры и правила для агента.** [Подробное ТЗ](./homework-5-star.md).
