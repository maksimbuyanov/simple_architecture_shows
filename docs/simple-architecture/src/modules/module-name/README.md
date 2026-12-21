# src/modules/module-name

Область видимости общих ресурсов одного module. В пути `~/modules/account/…` часть `account` обозначает владельца.

## Может импортировать

1. Presenter внутри module использует общие для него tasks, utils и storages. Task может вызвать другую task и обновить storage.
2. Utils получают данные аргументами. Storages хранят поля и подписки. Правила общих [utils](../../utils/README.md) и [storages](../../storages/README.md) сохраняются.
3. Локальные routes, features и шаги flows могут использовать `~/modules/account/components/code-input`.

## Кто использует

1. Внутри module доступны ресурсы своего уровня, включая их использование из вложенного flow.
2. Из других modules доступны публичные входы features и components. App также подключает routes и flows.

## Запрещено

1. Доступ из `modules/payment/` к `~/modules/account/tasks/send-code`. Общие для разных modules tasks размещаются в `src/tasks/`.
2. Импорт приватных ресурсов вложенных routes или flows из общей task module.

## Пример

```ts
// modules/account/routes/login/logic/presenter.ts
import { sendCode } from "~/modules/account/tasks/send-code"

export function presenter(phone: string) {
  return { onSubmit: () => sendCode(phone) }
}
```

В `modules/payment/` публичный UI подтверждения доступен через `~/modules/account/features/phone-verification`.

[Module](../README.md) · [Flow](../../flows/README.md)
