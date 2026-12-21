# src/routes/page-name/types.ts

Локальные типы props, данных View и результата presenter. Файл необязателен.

## Может импортировать

1. Типы из публичных API libs и доступных общих ресурсов через `import type`.

## Кто использует

1. `index.tsx` через `./types`, свой presenter через `../types` и локальные файлы того же уровня.

## Запрещено

1. Импорт из потомков или других веток. Публичный тип экспортируется через вход владельца.
2. Подписки, выполнение кода и вызовы tasks при импорте.

## Пример

```ts
export type Props = { title: string }
```

[View](index.md) · [Presenter](logic/presenter.md)
