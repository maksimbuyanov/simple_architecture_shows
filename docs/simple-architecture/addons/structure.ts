import type { Src } from "../structure";
import type { DeviceApp, DeviceRoute, SeparateApps } from "./byDevice/structure";
import type { WithFlows } from "./flows/structure";
import type { DomainModule, WithModules } from "./modules/structure";

/** [Module с вложенным flow](./README.md) */
type Domain = DomainModule<DeviceRoute> & WithFlows<DeviceRoute>;
/** [Modules и flows](./README.md) */
type Application = Src<DeviceRoute, DeviceApp> & WithModules<Domain> & WithFlows<DeviceRoute>;
/** [Когда нужны отдельные приложения](./byDevice/README.md) */
export type ExtendedProject = { src: Application } | SeparateApps<Application>;
