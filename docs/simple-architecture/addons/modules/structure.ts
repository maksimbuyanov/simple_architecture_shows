import type { Folders, Route, Scope } from "../../structure";

/** [Module](../../src/modules/module-name/README.md) */
export type DomainModule<P extends Route = Route> = Scope<P>;

/** [Modules](./src/modules/README.md) */
export type WithModules<M extends DomainModule = DomainModule> = {
	modules?: Folders<M>;
};
