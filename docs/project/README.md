# TV Shows Explorer — документация проекта

Домен: поиск и просмотр сериалов через TVmaze. Backend — «локальный», в Service
Worker; UI не знает, кто реализует контракт.

Архитектурные конвенции (слои, зависимости, контракты, tasks, stores, импорты)
лежат отдельно в [docs/architecture](../architecture/README.md) и не содержат
знаний об этом проекте.

## Что где

- [backend.md](./backend.md) — Service Worker, контракт команд, IndexedDB, авторизация и хранение избранного.
- [architecture-backlog.md](./architecture-backlog.md) — архитектурные замечания, разбираем по одному.
- [questions-for-author.md](./questions-for-author.md) — вопросы к автору архитектуры.
- [../testing/playwright-plan.md](../testing/playwright-plan.md) — план e2e-тестов.
- [../lessons/lesson_3/README.md](../lessons/lesson_3/README.md) — заметки к третьему уроку.

## Модули

- `src/modules/shows-search` — каталог, поиск, жанры, пагинация, избранное, меню пользователя (`user-menu`) и загрузка избранного страницы.
- `src/modules/auth` — вход по email.
- `src/storages` — супер-общие стороны, например `userStorage`.
- `src/logic` — общие кросс-фичевые хуки, например `useUnauthorizedHandler`.
- `src/tasks` — общие переиспользуемые tasks, например `restoreSession` и `invalidateSession`.
- `src/app` — shell: провайдеры и роутер, без загрузок данных.

## Маршруты

- `/` — каталог; доступен и гостю, и авторизованному пользователю.
- `/login` — вход по email; после успеха редирект на `/`.

## Авторизация

- Вход без пароля: единственное поле — email. Backend нормализует его (`trim` + lowercase) и открывает сессию.
- `auth.login` открывает сессию и возвращает её id; клиент хранит этот id в `localStorage`, а пользователя — в `userStorage`.
- При старте приложения `restoreSession` вызывает `auth.restore(sessionId)`. Если backend отвечает `UNAUTHORIZED` (сессии нет, она истекла или id чужой), клиент забывает сессию и продолжает гостем.
- Сессия живёт в памяти Service Worker и имеет TTL (7 дней); автовход по email больше не используется.
- `login` живёт в `src/modules/auth/logic/tasks`, `restoreSession`/`invalidateSession` — в `src/tasks`, `logout` — в `src/modules/shows-search/user-menu/logic/tasks`; компоненты вызывают их через презентеры.
- После входа email показывается в шапке. `logout` — фасад из `endSession` (закрыть сессию на backend) и `cleanStorages` (id сессии, `userStorage`, кеш избранного); презентер после выхода уводит на `/`.
- Форма входа использует нативные подсказки браузера (`name="email"` + `autocomplete="email"`); собственная история входов не хранится.
- Гость может искать и смотреть каталог. Звёздочки задизейблены с подсказкой «Войдите», кнопка избранного ведёт на `/login`.

## Персональное избранное

- Все операции требуют сессию: backend отвечает `UNAUTHORIZED`, даже если UI-защиту обойти.
- Ключ хранения — `(нормализованный email, id шоу)`. У каждого пользователя свой набор.
- `toggleFavorite` — фасад: выбор ветки, а сами шаги — `addFavorite` и `deleteFavorite`.
- `logout` явно очищает клиентский store избранного; при следующем входе тем же email список приходит с backend.
- На 401 транспорт возвращает `ok: false` с `error: AuthError` и отдельно вызывает `onUnauthorized`, зарегистрированный на старте приложения (`src/logic/useUnauthorizedHandler.ts`). Обработчик инвалидирует сессию и показывает тост о необходимости входа.
- Задачи и презентеры получают обычный `ok: false` и реагируют как на любую другую ошибку; протухшая сессия не требует частных проверок в бизнес-коде.
- Сессионные команды (`auth.*`) исключены из этого обработчика: отказ `restore` — штатный сценарий «гость», его разбирает `restoreSession`.

## Связь с архитектурными правилами

- Тосты и навигация живут в презентере или View; tasks возвращают результат.
- Команды backend описаны контрактом (`src/backend/contract`), UI общается только через него.
- Проверки архитектуры запускаются через `npm run lint:arch` и не содержат доменных правил.
