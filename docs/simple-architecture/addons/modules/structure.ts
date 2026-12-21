import type { Folders, Page, Scope } from "../../structure";

/** [Доменный модуль](./src/modules/README.md) */
export type DomainModule<P extends Page = Page> = Scope<P>;

/** [Модули в корне](./src/modules/README.md) */
export type WithModules<M extends DomainModule = DomainModule> = {
	modules?: Folders<M>;
};
