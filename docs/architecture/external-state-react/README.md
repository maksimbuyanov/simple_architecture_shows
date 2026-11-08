# Подход к состояниям: classny-external-state-react

Репозиторий: https://github.com/maksimbuyanov/classny-external-state-react

## Суть

Состояние живёт в **классах-сервисах вне React**. Каждый сервис — внешнее хранилище (external store). React-компоненты подписываются на него через `useSyncExternalStore`.

## Базовый класс `ListenerSyncExternalStorage`

Файл: [ListenerSyncExternalStorage.service.ts](./ListenerSyncExternalStorage.service.ts)

- `subscribe(listener)` — arrow-метод (не теряет `this`), вызывает `onAddFirstSubscriber()` при первом подписчике и `onDeleteLastSubscriber()` при последнем — удобно для lazy-инициализации/очистки.
- `emitChange()` — уведомляет подписчиков (перебор копии Set, безопасен при отписке во время вызова).
- Наследники хранят поля состояния и мутаторы, которые переприсваивают полям **новые ссылки** и зовут `emitChange()`.

## Использование в React

```ts
const checkboxes = useSyncExternalStore(
	filter.subscribe,
	() => filter.checkboxes,
);
```

- Первый аргумент — `subscribe`, второй — селектор снапшота.
- **Золотое правило селектора**: возвращать ссылку, стабильную между изменениями и меняющуюся при изменении (сравнение через `Object.is`). Подписываться на поле или примитив — ✅; возвращать свежий объект/массив из геттера — ❌ (бесконечные ре-рендеры, «getSnapshot should be cached»).

## Структура в оригинальном репо

- `src/core/` — базовый класс хранилища
- `src/filters/` — сервисы фильтров (наследники), DTO-контракт `getDTO()`
- `src/views/<Feature>/` — фича: `<Feature>.service.ts` (класс-сервис) + `<Feature>.types.ts`

## Файлы, сохранённые локально

- `ListenerSyncExternalStorage.service.ts` — базовый класс
- `ListenerSyncExternalStorage.service.test.ts` — пример теста
- `react-usage.md` — правила использования с `useSyncExternalStore`
- `CashFlowReport.service.ts` — пример фичи-сервиса
