:house: Homework #4 — Feature Flags
Продолжаем развивать TV Shows Explorer. На этой неделе реализуем собственный механизм Feature Flags и добавим первый флаг — переключение дизайна карточек сериалов.

:art: Основная цель — не идеальный дизайн, а архитектура: механизм флагов на backend, живое обновление интерфейса без перезагрузки и грамотное применение абстракции `libs`.

---

## 1. Что нужно сделать

### 1.1. Механизм Feature Flags на backend

- Добавить отдельный «GET-эндпоинт», через который из браузера можно прочитать и изменить значение флага.
- Механизм должен быть **универсальным**: поддерживать произвольный набор флагов, а не только один флаг для карточек.

> В нашем «локальном backend» (Service Worker) роли HTTP-эндпоинтов выполняют команды роутера (`auth.*`, `shows.*`). Поэтому «эндпоинт» = команды контракта:
> - `flags.list` — публичное состояние флагов текущей аудитории (name, value, без options);
> - `flags.settings` — настройки для админки (options + значения по группам);
> - `flags.set` — изменить значение флага для аудитории: `name`, `value`, `group`.
>
> Команды описываются в контракте (`src/backend/contract/`) и проходят через тот же роутер, что и остальные операции, — переход на настоящий HTTP-backend останется заменой транспорта, а не архитектуры.

### 1.2. Обновление интерфейса без перезагрузки

Если значение флага изменилось, карточки должны обновиться у всех пользователей **выбранной аудитории** автоматически — без перезагрузки страницы.

- Backend после изменения флага рассылает событие всем открытым вкладкам через `self.clients.matchAll(...)` и `client.postMessage(...)`.
- Каждый клиент подписывается на сообщения через `navigator.serviceWorker.addEventListener("message", ...)`.

Формат служебного сообщения — дискриминированный юнион по полю `type`:

```ts
// базовый тип — только type
interface SwMessage {
  type: string;
}

// name, value и group существуют ТОЛЬКО в варианте featureFlag
interface FeatureFlagMessage extends SwMessage {
  type: "featureFlag";
  name: string;      // например "shows.cardStyle"
  value: FeatureFlagValue; // T
  group: FeatureFlagGroup; // authenticated | guest
}
```

То есть у остальных (будущих) сообщений полей `name`/`value` может не быть — общий контракт задаёт лишь `type: string`.

### 1.3. Абстракция libs

Механизм флагов — отличный повод применить `libs`. Кроме самого механизма, пройдитесь по проекту и вынесите интеграции с браузером в `src/libs/` там, где это помогает разделить ответственность (см. кандидатов в плане ниже).

### 1.4. Первый флаг: новый дизайн карточек сериалов

Флаг переключает дизайн карточек. Новая стилистика:

- карточки **меньше**, по **4 в одну строку** на широком экране;
- постер фильма с пропорцией **2:3**, фотография на всю карточку;
- плашка названия — `position: absolute; bottom: 20px; left: 20px`;
- при наведении снизу выезжает **отдельная плашка с описанием**;
- кнопка «Добавить в избранное» появляется только когда описание **полностью выехало**;
- сериалы в избранном получают анимированную электрическую обводку (Electric Border) — референс: https://codepen.io/BalintFerenczy/pen/KwdoyEN.

### 1.5. Страница управления флагами (админка)

- Таблица: строка — флаг, колонки — **«Авторизованные»** и **«Гости»**, в каждой `<select>`.
- Отдельные кнопки **«Сохранить»** и **«Сбросить»**: селекты меняют черновик, сохранение отправляет изменённые значения по очереди, сброс возвращает последние сохранённые значения.
- При ошибке сохранения показывается, какой флаг не удалось изменить.
- Доступна только после входа под `administra@tor.ru` (учебный проект — на безопасности можно слегка сэкономить).

### 1.6. Первичная загрузка

При **первой загрузке** приложения нужно вычитать публичные фича-флаги (`flags.list`) для текущей аудитории и строить интерфейс уже по ним. Флаги перечитываются при смене аудитории: первый заход, `login`, `restoreSession`, `logout`, 401. Дальше значения обновляются живыми событиями из п. 1.2.

---

## 2. Рекомендуемый дизайн решения

### 2.1. Контракт (`src/backend/contract/`)

`entities.ts` — доменные типы флагов:

```ts
export type FeatureFlagValue = string | number | boolean;

export const FEATURE_FLAG_GROUPS = ["authenticated", "guest"] as const;
export type FeatureFlagGroup = (typeof FEATURE_FLAG_GROUPS)[number];

/** Публичное состояние: только имя и значение для текущей аудитории */
export interface FeatureFlag {
  name: string;
  value: FeatureFlagValue;
}

/** Настройки для админки: options и значения по аудиториям */
export interface FeatureFlagSetting {
  name: string;
  options: readonly FeatureFlagValue[];
  values: Record<FeatureFlagGroup, FeatureFlagValue>;
}

export interface SetFeatureFlagParams {
  name: string;
  value: FeatureFlagValue;
  group: FeatureFlagGroup;
}
```

`messages.ts` — команды и payload-карта:

```ts
export const BackendCommands = {
  // ...существующие
  getFlags: "flags.list",
  getFlagSettings: "flags.settings",
  setFlag: "flags.set",
} as const;

export interface CommandPayloadMap {
  // ...существующие
  "flags.list": { params: undefined; result: FeatureFlag[] };
  "flags.settings": { params: undefined; result: FeatureFlagSetting[] };
  "flags.set": { params: SetFeatureFlagParams; result: FeatureFlagSetting };
}
```

Новый файл `feature-flags.ts` — типы push-сообщений и константа админа:

```ts
export const ADMIN_EMAIL = "administra@tor.ru";

export const FEATURE_FLAG_MESSAGE_TYPE = "featureFlag" as const;

export interface SwMessage { type: string; }

export interface FeatureFlagMessage extends SwMessage {
  type: typeof FEATURE_FLAG_MESSAGE_TYPE;
  name: string;
  value: FeatureFlagValue;
  group: FeatureFlagGroup;
}
```

> Guard `isFeatureFlagMessage` — клиентский разбор входящих сообщений, поэтому живёт в `src/libs/feature-flags/core/guards.ts`, а не в контракте backend.
>
> `ADMIN_EMAIL` нужен только backend: `flags.set` проверяет email, а клиенту роль приходит вычисляемым флагом `admin.isAdmin`. В `User` поля `isAdmin` нет.

### 2.2. Backend (`src/backend/`)

`service/feature-flags-service.ts` — реестр флагов и значения в памяти (по аналогии с сессиями):

```ts
const FLAG_REGISTRY = [
  { name: "shows.cardStyle", options: ["classic", "poster"] as const, defaultValue: "classic" as const },
  // ...будущие флаги
];

// значения в IndexedDB: { name, values: { authenticated, guest } }
export async function listFlags(): Promise<FeatureFlag[]>; // публично: {name,value} текущей группы
export async function getFlagSettings(): Promise<FeatureFlagSetting[]>; // только админ
export async function setFlag(params: SetFeatureFlagParams): Promise<FeatureFlagSetting>;
```

- `setFlag` валидирует имя (флаг существует), значение (входит в `options`) и группу; иначе `BackendError("BAD_REQUEST", ...)`.
- `setFlag`/`getFlagSettings` проверяют права: `getCurrentUser()?.email === ADMIN_EMAIL`, иначе `BackendError("UNAUTHORIZED", ...)`. `editFlags` на клиент не приходит и из UI не переключается.
- Значения хранятся в IndexedDB (`flags`), поэтому переживают перезапуск SW и общие для всех вкладок.

`broadcast.ts` — рассылка push-сообщений (тонкая обёртка над `self.clients`):

```ts
export async function broadcastToClients(message: SwMessage): Promise<void> {
  const clients = await self.clients.matchAll({
    type: "window",
    includeUncontrolled: true,
  });
  for (const client of clients) {
    client.postMessage(message);
  }
}
```

`sw.ts`:

- расширить тип `SwGlobalScope.clients` методом `matchAll(...)`;
- зарегистрировать `flags.list` → `listFlags`, `flags.settings` → `getFlagSettings`, `flags.set` → `setFlag` + `broadcastToClients({ type: "featureFlag", name, value, group })`.

### 2.3. Клиент: lib, store, tasks

`src/libs/feature-flags/` — интеграция с push-каналом SW (новая lib):

```
feature-flags/
  index.ts                        — публичная точка входа
  core/
    subscribe.ts                  — subscribeToFeatureFlags(listener): () => void
    guards.ts                     — guard isFeatureFlagMessage + типы сообщений
  adapters/
    feature-flag-storage.ts       — store флагов + loadedFor
    load-feature-flags.ts         — flags.list → store
    apply-feature-flag-change.ts  — broadcast → store, аудитория из loadedFor
    use-feature-flag-sync.ts      — React-хук: effect по переданному user + подписка
```

- `core/subscribe.ts` оборачивает `navigator.serviceWorker.addEventListener("message", ...)`, фильтрует `isFeatureFlagMessage` и возвращает unsubscribe. Это ядро **без React** (браузерный API — его задача).
- `adapters` держат состояние флагов и React-хук; это разрешено конвенцией libs (адаптер может держать собственное состояние и геттеры/сеттеры).
- `feature-flag-storage` хранит `Map<string, FeatureFlag>` и `loadedFor` (undefined — ещё не грузили, null — гость, email — пользователь).
- `loadFeatureFlags(user)` — внутренняя функция lib; вызывается только из `useFeatureFlagSync` при смене пользователя. `loadedFor` не даёт сделать повторный запрос, если флаги уже загружены для этого пользователя.
- `useFeatureFlagSync(user)` не знает про `userStorage`: пользователя передаёт приложение — `src/features/feature-flags/useFeatureFlags.ts` (тонкая привязка к `userStorage`).
- `applyFeatureFlagChange` определяет аудиторию по `loadedFor`, а не по `userStorage`.
- `subscribeToFeatureFlags` и `loadFeatureFlags` не экспортируются из `index.ts`: публично доступны только стор и хук синхронизации.

Подключить в `src/app/App.tsx` рядом с `useRestoreSession()`.

`src/libs/backend-client/` — добавить методы транспорта:

```ts
getFlags(): Promise<BackendResult<FeatureFlag[]>>;
getFlagSettings(): Promise<BackendResult<FeatureFlagSetting[]>>;
setFlag(params: SetFeatureFlagParams): Promise<BackendResult<FeatureFlagSetting>>;
```

### 2.4. Первый флаг и карточка

- Флаг: `shows.cardStyle`, значения `classic` | `poster`, дефолт `classic`.
- Постер на всю карточку (пропорция 2:3); плашка названия — `position: absolute; bottom: 20px; left: 20px`.
- При наведении снизу выезжает отдельная плашка с описанием; кнопка избранного появляется после её полного выезда.
- Избранная карточка получает electric border: SVG-фильтр со смещением + слои обводки/свечения (класс `show-poster-shell--favorite`).
- Базовые стили карточки, electric border и SVG-фильтр подключаются компонентом `poster-card-styles` только для poster-варианта (рядом со списком), а не глобальным CSS.
- `useShowCardVariant()` (`src/modules/shows-search/logic/useShowCardVariant.ts`) читает флаг и сразу возвращает `variant: "classic" | "poster"`.
- `show-card/logic/usePresenter.ts` и `shows-grid/logic/usePresenter.ts` вызывают этот хук сами; `variant` не передаётся пропсом.
- Сетка `shows-grid` для poster-варианта: `cols={{ base: 2, sm: 3, lg: 4 }}`.
- Базовые стили poster-карточки — в `src/index.css`; electric-стили инжектятся только при poster-варианте.

### 2.5. Страница флагов

Новый модуль-страница `src/modules/flags/` + маршрут `/flags` в `app/router`:

- презентер: доступ если вычисляемый флаг `admin.isAdmin` — `true`, иначе заглушка «Нет доступа» (или редирект на `/`);
- настройки грузятся отдельной задачей `loadFlagSettings` (`flags.settings`, только админ): `options` и значения обеих аудиторий;
- таблица: строка = флаг, колонки «Авторизованные» и «Гости», в каждой `<select>`; селекты меняют черновик, «Сохранить» отправляет изменённые значения по очереди (`saveFlagSettings`), «Сбросить» откатывает черновик к последним сохранённым;
- `admin.editFlags` на клиент не приходит и в таблице отсутствует.

---

## 3. План работ

### Этап A. Контракт

- [ ] A1. `entities.ts`: `FeatureFlagValue`, `FEATURE_FLAG_GROUPS`/`FeatureFlagGroup`, `FeatureFlag`, `FeatureFlagSetting`, `SetFeatureFlagParams`.
- [ ] A2. `messages.ts`: команды `flags.list` / `flags.settings` / `flags.set` + записи `CommandPayloadMap`.
- [ ] A3. Новый `contract/feature-flags.ts`: `ADMIN_EMAIL`, `SwMessage`, `FeatureFlagMessage` (с `group`); guard — в `libs/feature-flags`.
- [ ] A4. Вычисляемый read-only флаг `admin.isAdmin` в `listFlags` (email-админ); в `User` поля `isAdmin` нет, `editFlags` на клиент не приходит.

### Этап B. Backend

- [ ] B1. `service/feature-flags-service.ts`: реестр флагов, `listFlags` (публично, без options), `getFlagSettings` (админ), `setFlag` (валидация + права + группа).
- [ ] B2. `repository/flags-repository.ts` + таблица `flags` в IndexedDB (v4) — значения по аудиториям.
- [ ] B3. `backend/broadcast.ts` + `sw.ts`: зарегистрировать команды, рассылать `{ type: "featureFlag", name, value, group }`.
- [ ] B4. Тесты: дефолты, группы, изоляция guest/authenticated, settings, права, валидация.

### Этап C. Клиент: lib / store / tasks

- [ ] C1. `src/libs/feature-flags/`: core (subscribe, guards) + adapters (store, load, apply, useFeatureFlagSync); `index.ts` без `subscribeToFeatureFlags`.
- [ ] C2. `adapters/feature-flag-storage.ts`: store с `Map<string, FeatureFlag>` и `loadedFor`.
- [ ] C3. `adapters/load-feature-flags.ts` + методы `getFlags`/`getFlagSettings`/`setFlag` в `backend-client`.
- [ ] C4. `adapters/use-feature-flag-sync.ts` принимает `user`; `src/features/feature-flags/useFeatureFlags.ts` связывает его с `userStorage`; `loadFeatureFlags` внутренний, `loadedFor` защищает от повторной загрузки.

### Этап D. Первый флаг — дизайн карточек

- [ ] D1. Зарегистрировать флаг `shows.cardStyle` (`classic`/`poster`).
- [ ] D2. Poster-карточка: постер 2:3, плашка названия absolute bottom 20 left 20, плашка описания выезжает снизу по hover.
- [ ] D3. Кнопка избранного появляется после выезда описания; у избранной карточки electric border по референсу.
- [ ] D4. `useShowCardVariant` читает флаг; `show-card` и `shows-grid` вызывают хук, `variant` не идёт пропсом.

### Этап E. Страница флагов (админка)

- [ ] E1. `src/modules/flags/` + маршрут `/flags`.
- [ ] E2. Гейт по вычисляемому `admin.isAdmin` (клиент) + бэкенд-проверка в `flags.settings`/`flags.set`.
- [ ] E3. Таблица: строки — флаги, колонки «Авторизованные»/«Гости», `<select>` в каждой; кнопки «Сохранить» (по очереди отправляет изменения) и «Сбросить» (откатывает черновик).

### Этап F. libs-рефакторинг и финальные проверки

- [ ] F1. Вынести прямую интеграцию `navigator.serviceWorker.register` из `main.tsx` в lib (например, `backend-client/core/register-service-worker.ts`) — демонстрация абстракции `libs` на существующем коде.
- [ ] F2. Обновить `docs/project/backend.md` (новые команды `flags.list`/`flags.set`, broadcast) и `docs/project/README.md` (маршрут `/flags`).
- [ ] F3. `npm run check`, `npm run lint`, `npm run lint:arch`, `npm run test:unit`, `npm run build` — всё зелёное.

---

## 4. Нюансы, которые важно не пропустить

1. **Два канала обмена.** Запрос/ответ идёт через `MessageChannel` (порт), а push-события — через `client.postMessage` и ловятся на `navigator.serviceWorker.addEventListener("message", ...)`. Не перепутать: guard `isFeatureFlagMessage` отсекает и `BackendResponse` (у него нет `type`), и будущие типы.
2. **`includeUncontrolled: true`** в `matchAll`, чтобы событие получали и только что открытые/неуправляемые вкладки.
3. **`value` стора — новый `Map`.** Присваивать `new Map(old).set(name, value)` (или новый `Map`), а не мутировать старый, иначе `@observable` не сработает.
4. **`setFeatureFlag` не применяет флаг локально.** Значение приходит отдельным broadcast-событием всем клиентам; клиент применяет его только если `group` совпадает с его аудиторией.
5. **Настройки и публичный стор — разные данные.** Публичный `flags.list` не содержит `options`; таблица админки читает `flags.settings` (options + значения обеих групп).
6. **Проверка прав на backend.** `flags.settings` и `flags.set` должны проверять `ADMIN_EMAIL` на backend (иначе UI-гейт обходится из консоли). `flags.list` остаётся открытым — он нужен при первичной загрузке.
7. **Дефолт до загрузки флагов.** Пока `flags.list` не вернулся, стор пуст; карточка может считать «нет флага» = `classic` (совпадает с бэкенд-дефолтом), чтобы не было видимого скачка.
8. **Права на редактирование — только у админа.** `admin.isAdmin` — вычисляемый read-only флаг; `editFlags` на клиент не приходит и из UI не переключается. В `User` никакой роли нет.
9. **Персистентность.** Значения флагов лежат в IndexedDB (`flags`, схема v4), иначе переключение терялось бы при перезапуске SW и не было бы общим для вкладок.

---

## 5. Задачи со звёздочкой (после сдачи ТЗ, не в этом ТЗ)

- [ ] **Проверить `src/shared` на полное удаление.** Разобрать содержимое (`utils/html`, `utils/useDebounceSearch`, `decorators/observable`, `api/errors`) и решить, можно ли разнести его по существующим слоям (`libs`, `core`, `storages`, `app`/`logic`/`tasks`) и удалить папку совсем. Зафиксировать, что не имеет «дома» в текущих слоях, и не ухудшит ли перенос читаемость/границы.
- [ ] **Разобрать `src/core`.** Проверить, стоит ли разносить `core` (`EmptyQueryRegistry`, `RequestGuard`, возможно `PaginatedResult`-утилиты) по имеющимся слоям или оставить `core` как инфраструктурные примитивы вне слоёв. Зафиксировать критерий: что считается `core`, а что — `libs`/`shared`/`tasks`.
- [ ] **Проверить необходимость `searchRequestGuard`.** Оценить, можно ли отказаться от общего guard'а поиска (например, в пользу request id или `AbortSignal` на уровне транспорта) и убрать ручную синхронизацию поиска, пагинации и жанров. Сейчас он лежит в `src/routes/shows-search/search-request-guard.ts`.
- [ ] **Переименовать `src/modules` → `src/routes`.** Оценить, насколько имя `routes` точнее отражает смысл (страницы/фичи), обновить импорты, конфиг `module-isolation`, архитектурные проверки, документацию и `AGENTS.md`; решить, остаётся ли термин «модуль» концепцией или тоже переименовывается.

- [ ] **Частичное обновление флагов в `loadFeatureFlags`.** Сейчас `loadFeatureFlags` всегда загружает весь список (`flags.list`) и целиком заменяет `Map` в `featureFlagStorage`. Обновление может прийти по одному конкретному флагу — нужно менять только его значение, не перезаписывая остальные; продумать формат частичного обновления стора и его связь с `loadedFor`.
- [ ] **Точечный селектор для `useShowCardVariant`.** Сейчас хук подписан на весь стор флагов (`featureFlagStorage.useFlags()`) и перерендеривается при изменении любого флага. Нужен селектор только по `shows.cardStyle`, например производное значение через `useSyncExternalStore`: `flags.get(SHOWS_CARD_STYLE_FLAG)?.value === "poster" ? "poster" : "classic"`. Карточки должны перерендериваться только при смене своего флага.

:rocket: Enjoy! Да прибудет с вами сила! :fire:
