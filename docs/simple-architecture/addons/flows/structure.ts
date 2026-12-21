import type { Component, Folders, Resources, Route } from "../../structure";

/** [Flow](./src/flows/README.md) */
export type Flow<P extends Route = Route> = Resources & {
	/** [Публичный вход](../../src/flows/flow-name/index.md) */
	index: "index.ts";
	/** [Шаги flow](../../src/flows/flow-name/routes/README.md) */
	routes: [P, P, ...P[]];
	components?: Folders<Component>;
};

/** [Flows](./src/flows/README.md) */
export type WithFlows<P extends Route = Route> = {
	flows?: Folders<Flow<P>>;
};
