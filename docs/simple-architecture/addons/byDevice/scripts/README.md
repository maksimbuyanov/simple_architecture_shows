# byDevice

Внутри component или `app/router/` наличие `mobile/` или `desktop/` включает проверку обоих входов и запрет импортов между версиями.

Обе версии подключает владелец. Соседние компоненты обращаются к нему через публичный вход.

## Нарушение

Есть `catalog/mobile/index.tsx`, отсутствует `catalog/desktop/index.tsx`.

## Исправление

Вынести вторую версию в `catalog/desktop/index.tsx`. В `catalog/index.tsx` оставить выбор версии.

[Правила](../README.md) · [Код](check.js) · [Тесты](check.test.js) · [Запуск](../../../scripts/README.md)
