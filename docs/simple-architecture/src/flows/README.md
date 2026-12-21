# src/flows

Flow — последовательность из двух или более связанных routes с общим результатом. Может находиться в `src/flows/` или `src/modules/module-name/flows/`.

## Может импортировать

1. Собственные routes через [index.ts](flow-name/index.md).
2. Ресурсы своего flow, родительского module и приложения в пределах роли каждого файла.

## Кто использует

1. App подключает весь flow через `~/flows/verify-email` или `~/modules/account/flows/verify-email`.

## Запрещено

1. Доступ к шагам, tasks, utils, storages и components извне flow.
2. Импорт одного шага из другого или подключение одного flow из другого.

## Пример

```text
flows/verify-email/
  index.ts
  routes/
    email/index.tsx
    confirm/index.tsx
  components/code-input/index.tsx
  tasks/send-code.ts
  storages/draft.ts
  utils/normalize-email.ts
```

В [схеме](../../addons/flows/structure.ts) поле `routes` — кортеж, который задаёт минимум два шага. В проекте каждому шагу соответствует именованная папка. Порядок шагов определяет `index.ts`. Presenter шага читает черновик через `~/flows/verify-email/storages/draft`.

[Шаги и общие ресурсы](flow-name/routes/README.md) · [Схема](../../addons/flows/structure.ts) · [Проверка](../../addons/flows/scripts/README.md)
