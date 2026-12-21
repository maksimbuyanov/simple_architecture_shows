import * as byDevice from "../addons/byDevice/scripts/check.js";
import * as flows from "../addons/flows/scripts/check.js";
import * as modules from "../addons/modules/scripts/check.js";
import * as access from "./access/check.js";
import * as app from "./app/check.js";
import * as components from "./components/check.js";
import { join } from "./engine/tree.js";
import * as features from "./features/check.js";
import * as imports from "./imports/check.js";
import * as libs from "./libs/check.js";
import * as logic from "./logic/check.js";
import * as main from "./main/check.js";
import * as naming from "./naming/check.js";
import * as routes from "./routes/check.js";
import * as storages from "./storages/check.js";
import * as structure from "./structure/check.js";
import * as tasks from "./tasks/check.js";
import * as utils from "./utils/check.js";

export const layers = {
	main,
	app,
	libs,
	routes,
	features,
	components,
	logic,
	tasks,
	storages,
	utils,
	imports,
	naming,
	structure,
	access,
};

export function checksFor(ctx) {
	const checks = { ...layers };
	if (ctx.dirs.has("modules")) checks.modules = modules;
	if ([...ctx.scopes.keys()].some((scope) => ctx.dirs.has(join(scope, "flows"))))
		checks.flows = flows;
	ctx.variants = byDevice.findVariants(ctx);
	if (ctx.variants.size) checks.byDevice = byDevice;
	return checks;
}
