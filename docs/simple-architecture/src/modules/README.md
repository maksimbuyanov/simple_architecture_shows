# src/modules

Module группирует код одной предметной области. Содержит routes, features, flows, components, tasks, storages и utils по необходимости. Общего `index.ts` нет.

## Может импортировать

1. Собственные ресурсы и общие слои приложения.
2. Публичные components и features другого module. Для каждого файла сохраняются ограничения его роли.

## Кто использует

1. App подключает routes и flows по полному пути.
2. Внешние ветки могут подключать публичные features и components.
3. Tasks, storages и utils уровня module доступны только внутри него.

## Запрещено

1. Папки `libs/`, `app/` и вложенные `modules/` внутри module.
2. Общий index с реэкспортами. Обращение к приватным файлам другого module.

## Пример

```text
modules/account/
  routes/login/index.tsx
  components/code-input/index.tsx
  features/phone-verification/
    index.ts
    components/verification-form/index.tsx
  flows/sign-up/
    index.ts
    routes/phone/index.tsx
    routes/confirm/index.tsx
  tasks/send-code.ts
  storages/phone.ts
  utils/format-phone.ts
```

[Доступ внутри module](module-name/README.md) · [Схема](../../addons/modules/structure.ts) · [Проверка](../../addons/modules/scripts/README.md)
