# Расширения

| Расширение                          | Назначение                          | Путь                                      | Схема                                    |
| ----------------------------------- | ----------------------------------- | ----------------------------------------- | ---------------------------------------- |
| [modules](../src/modules/README.md) | Группировка по предметной области   | `src/modules/account/`                    | [DomainModule](modules/structure.ts)     |
| [flows](../src/flows/README.md)     | Последовательность связанных routes | `src/flows/sign-up/`                      | [Flow](flows/structure.ts)               |
| [byDevice](byDevice/README.md)      | Варианты UI и router                | `mobile/` и `desktop/` у одного владельца | [DeviceComponent](byDevice/structure.ts) |

Расширения опциональны и совместимы между собой. [Проверки](../scripts/layers.js) определяют их по структуре проекта. Внутри продолжают действовать правила каждого слоя.

```text
src/modules/account/flows/sign-up/
  index.ts
  routes/
    email/
      index.tsx
      mobile/index.tsx
      desktop/index.tsx
    confirm/index.tsx
  storages/draft.ts
```

App подключает `~/modules/account/flows/sign-up`. Обе версии `email` получают доступ к одному `storages/draft.ts`. Прямой импорт `confirm` из `email` запрещён.

[Совместная схема](structure.ts) · [Базовая структура](../src/README.md)
