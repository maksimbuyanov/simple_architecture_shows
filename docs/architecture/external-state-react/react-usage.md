# Использование в React (`useSyncExternalStore`)

Фильтр — это внешнее хранилище. Компонент подписывается на него хуком `useSyncExternalStore`:

```ts
const checkboxes = useSyncExternalStore(filter.subscribe, () => filter.checkboxes);
// ...
<Checkboxes value={checkboxes} onChange={filter.updateBadges} />
```

- Первый аргумент — `filter.subscribe` (метод-arrow, `this` не теряется).
- Второй аргумент — **селектор снапшота**: возвращает то, что читает компонент.

## Золотое правило селектора

**Селектор должен возвращать ссылку, которая стабильна между изменениями и меняется при изменении.**
`useSyncExternalStore` сравнивает результат селектора через `Object.is`.

Это выполняется автоматически, если подписываться на **поле фильтра** или **примитив**, потому что
мутаторы присваивают полю новую ссылку:

```ts
// ✅ ОК: поле переприсваивается новой ссылкой в updateBadges/update/select
useSyncExternalStore(filter.subscribe, () => filter.checkboxes);
useSyncExternalStore(filter.subscribe, () => filter.value);
useSyncExternalStore(filter.subscribe, () => filter.isCheckedAll); // примитив (boolean)
```

## Чего нельзя делать

**Нельзя возвращать из селектора свежий объект/массив, создаваемый на каждый вызов** — это новая
ссылка при каждом рендере, `Object.is` всегда `false`, отсюда бесконечный цикл ре-рендеров и
предупреждение React «getSnapshot should be cached».

```ts
// ❌ getDTO() создаёт новый объект каждый вызов
useSyncExternalStore(filter.subscribe, () => filter.getDTO());

// ❌ геттер аллоцирует новый массив (this.checkboxes.map(...))
useSyncExternalStore(filter.subscribe, () => filter.checkboxesValue);

// ❌ маппинг/фильтрация прямо в селекторе
useSyncExternalStore(filter.subscribe, () => filter.checkboxes.map(toLabel));
```

Если нужно производное значение — сначала возьми стабильное поле селектором, а преобразование сделай
уже в теле компонента (оно пере-выполнится на ре-рендере):

```ts
const checkboxes = useSyncExternalStore(
	filter.subscribe,
	() => filter.checkboxes,
);
const labels = checkboxes.map(toLabel); // производное считаем в рендере, не в селекторе
```

## Несколько подписок на один фильтр

Разные компоненты могут независимо подписываться на разные срезы одного инстанса — контрол на
`filter.checkboxes`, счётчик на `filter.isCheckedAll`, кнопка сброса просто дергает `filter.reset`.
Пробрасывать пропсы не нужно, источник истины один.

## Мутации из UI

- Меняй состояние только через мутаторы фильтра (`update`, `updateBadge(s)`, `select`, `reset`,
  `onSelectAll`). Они сами зовут `emit`.
- Не присваивай поля фильтра напрямую из компонента — подписчики не будут уведомлены, а инвариант
  неизменяемости может нарушиться.
- `reset` и `onSelectAll` объявлены как arrow-поля, их можно передавать как колбэки напрямую
  (`onClick={filter.reset}`).

## Памятка

| Делать                                 | Не делать                                                |
| -------------------------------------- | -------------------------------------------------------- |
| Селектор → поле или примитив           | Селектор → `getDTO()` / `.map()` / новый объект          |
| Производные считать в теле компонента  | Производные считать в селекторе                          |
| Менять состояние через мутаторы        | Присваивать поля фильтра напрямую                        |
| `filter.subscribe` как первый аргумент | Оборачивать `subscribe` в новую функцию на каждый рендер |
