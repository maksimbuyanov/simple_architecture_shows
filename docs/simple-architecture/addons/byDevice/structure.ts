import type { App, Component, File, Page, Src } from "../../structure";

/** [Две версии](./src/pages/component/README.md) */
type ByDevice<T> = { desktop: T; mobile: T };

/** [Выбор композиции](./src/pages/component/README.md) */
export type DeviceComponent = Component &
	({ desktop?: never; mobile?: never } | ByDevice<Component>);

/** [Страница с двумя композициями](./src/pages/component/README.md) */
export type DevicePage = Page & DeviceComponent;

/** [Выбор навигации](./src/app/README.md) */
export type DeviceApp = Omit<App, "router"> & {
	router: File | ByDevice<File>;
};

/** [Раздельные сборки](./README.md) */
export type SeparateApps<S = Src> = ByDevice<{ src: S }>;
