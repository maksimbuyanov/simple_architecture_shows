import type { Src } from "../structure";
import type { DeviceApp, DevicePage, SeparateApps } from "./byDevice/structure";
import type { WithFlows } from "./flows/structure";
import type { DomainModule, WithModules } from "./modules/structure";

/** [Пример сочетания всех расширений](./README.md) */
type Domain = DomainModule<DevicePage> & WithFlows<DevicePage>;
/** [Общие страницы и сценарии](./README.md) */
type Application = Src<DevicePage, DeviceApp> & WithModules<Domain> & WithFlows<DevicePage>;
/** [Одна или две сборки](./byDevice/README.md) */
export type ExtendedProject = { src: Application } | SeparateApps<Application>;
