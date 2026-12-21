---
paths: ["src/routes/**/index.tsx"]
ids: ["presenter", "view-tasks", "component-placement"]
---
## View

Оставь разметку и условный рендеринг. Логику вынеси в presenter или usePresenter. Не импортируй tasks напрямую. Дочерний компонент, нужный только этому уровню, размещай рядом с index.tsx, даже при нескольких вызовах.
