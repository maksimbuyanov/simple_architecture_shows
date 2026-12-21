# src/routes/page-name/sub-component

Прямой дочерний component. Занимает отдельную папку рядом с `index.tsx` родителя. Число таких папок произвольное, включая ноль. Повторный рендер в одном родителе не требует `components/`.

## Может импортировать

1. Свой presenter, собственные дочерние components и общие components ветки, UI Kit и публичные components из features.
2. Публичный вход соседа того же уровня. Для повторного использования ниже по дереву предназначена [components/](../components/README.md).
3. Ресурсы предков доступны [своей logic](logic/README.md) через алиас.

## Кто использует

1. Родитель импортирует `./search-bar`. Прямой сосед может использовать публичный вход по алиасу.
2. Доступ к внутренним файлам остаётся у владельца.

## Запрещено

1. Импорт приватных файлов родителя и соседей. Доступ к произвольной вложенной ветке в обход её владельца.
2. Вызов tasks и обращение к storages в `index.tsx`.

## Пример

```text
routes/catalog/
  index.tsx
  search-bar/
    index.tsx
    logic/presenter.ts
    clear-button/index.tsx
```

`catalog/index.tsx` подключает `./search-bar`. Кнопку `./clear-button` подключает только `search-bar/index.tsx`.

[Правила View](../index.md) · [Доступ к ресурсам](../../../README.md)
