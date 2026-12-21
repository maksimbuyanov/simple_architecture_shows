import type { App, Component, File, Route, Src } from "../../structure";

/** [Две версии](./src/routes/component/README.md) */
type ByDevice<T> = { desktop: T; mobile: T };

/** [Две версии одного блока](./src/routes/component/README.md) */
export type DeviceComponent = Component &
	({ desktop?: never; mobile?: never } | ByDevice<Component>);

/** [Route с двумя версиями](./src/routes/component/README.md) */
export type DeviceRoute = Route & DeviceComponent;

/** [App с двумя router](./src/app/README.md) */
export type DeviceApp = Omit<App, "router"> & {
	router: File | ByDevice<File>;
};

/** [Раздельные сборки](./README.md) */
export type SeparateApps<S = Src> = ByDevice<{ src: S }>;
