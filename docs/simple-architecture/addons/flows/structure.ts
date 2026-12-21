import type { Component, Folders, Page, Resources } from "../../structure";

/** [Шаги одного сценария](./src/flows/README.md) */
export type Flow<P extends Page = Page> = Resources & {
	index: "index.ts";
	routes: [P, P, ...P[]];
	components?: Folders<Component>;
};

/** [Сценарии приложения или модуля](./src/flows/README.md) */
export type WithFlows<P extends Page = Page> = {
	flows?: Folders<Flow<P>>;
};
