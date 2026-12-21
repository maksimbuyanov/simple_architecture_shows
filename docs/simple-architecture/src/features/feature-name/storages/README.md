# src/features/feature-name/storages

Состояние одной feature. Поля и hooks подписки разделяют одну область видимости внутри feature. В публичный API они попадают независимо друг от друга.

## Может импортировать

Другие доступные storages, обычные utils, типы и libs для управления состоянием.

## Кто использует

Presenter и hooks feature читают данные. Tasks меняют поля. Внешний presenter может подписаться на изменения через опубликованный hook.

## Запрещено

Вызовы tasks, методы-мутаторы и импорт UI. Публикация hook не открывает доступ к файлу storage.

## Пример

`storages/queue.ts` экспортирует `queue` и `useAlerts`. Если [index.ts](../index.md) реэкспортирует только `useAlerts`, внешний presenter получает подписку через `~/features/alerts`. За добавление сообщения отвечает [addAlert](../tasks/README.md).

[Правила storages](../../../storages/README.md)
