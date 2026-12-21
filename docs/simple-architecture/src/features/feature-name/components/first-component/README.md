# src/features/feature-name/components/first-component

Владелец одного View. Файл `index.tsx` отображает данные, `logic/presenter.ts` управляет поведением. Для фоновой подписки View может вызвать `usePresenter` и вернуть `null`.

## Может импортировать

1. [View](../../../../routes/page-name/index.md) получает данные и callbacks через `./logic/presenter`.
2. [Presenter](../../../../routes/page-name/logic/presenter.md) имеет доступ к своим приватным ресурсам, ресурсам ветки и общим ресурсам feature.

## Кто использует

Другие файлы feature импортируют component по папке. Для доступа извне нужен реэкспорт через [index.ts](../../index.md).

## Запрещено

Прямой доступ из View к tasks и storages. Импорт публичного index собственной feature из presenter.

## Пример

```text
features/alerts/components/alerts/
  index.tsx
  logic/presenter.ts
  alert-item/index.tsx
```

В `logic/presenter.ts` подписка доступна через `../../../storages/queue`. В `index.tsx` вложенный UI доступен через `./alert-item`.
