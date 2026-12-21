/** [Имена файлов и папок](./src/README.md) */
export type File = `${string}.${"ts" | "tsx" | "js" | "jsx" | "css"}`;
/** [Дерево src](./src/README.md) */
export type Folders<T> = Record<string, T>;

/** [Папка одной функции](./src/tasks/task-name/README.md) */
type FunctionFolder = Record<string, File> & {
	index: "index.ts";
	types?: "types.ts";
};
/** [Utils](./src/utils/README.md) */
type FilesOrFolder = Record<string, File | FunctionFolder>;

/** [Общие ресурсы](./src/README.md) */
export type Resources = {
	/** [Utils](./src/utils/README.md) */
	utils?: FilesOrFolder;
	/** [Tasks](./src/tasks/README.md) */
	tasks?: FilesOrFolder;
	/** [Storages](./src/storages/README.md) */
	storages?: File[];
};

/** [Приватная logic](./src/routes/page-name/logic/README.md) */
type Logic = {
	/** [Presenter](./src/routes/page-name/logic/presenter.md) */
	presenter: "presenter.ts";
	/** [Tasks](./src/routes/page-name/logic/tasks/README.md) */
	tasks?: FilesOrFolder;
	/** [Utils](./src/routes/page-name/logic/utils/README.md) */
	utils?: FilesOrFolder;
	/** [Storages](./src/routes/page-name/logic/storages/README.md) */
	storages?: File[];
};

/** [Component](./src/routes/page-name/README.md) */
export type Component = {
	/** [View](./src/routes/page-name/index.md) */
	index: "index.tsx";
	/** [Types](./src/routes/page-name/types.md) */
	types?: "types.ts";
	/** [Styles](./src/routes/page-name/styles.md) */
	css?: `${string}.css`;
	/** [Logic](./src/routes/page-name/logic/README.md) */
	logic?: Logic;
	/** [Sub-component](./src/routes/page-name/sub-component/README.md) */
	[child: `${string}/`]: Component;
	/** [Components](./src/routes/page-name/components/README.md) */
	components?: Folders<Component>;
	/** [Tasks](./src/routes/page-name/tasks/README.md) */
	tasks?: FilesOrFolder;
	/** [Utils](./src/routes/page-name/utils/README.md) */
	utils?: FilesOrFolder;
	/** [Storages](./src/routes/page-name/storages/README.md) */
	storages?: File[];
};

/** [Route](./src/routes/README.md) */
export type Route = Component;
/** @deprecated Для совместимости с предыдущими версиями addons. Используйте [Route](./src/routes/README.md). */
export type Page = Route;
/** [Feature](./src/features/feature-name/index.md) */
export type Feature = Resources & {
	index: "index.ts";
	/** [Components внутри feature](./src/features/feature-name/components/README.md) */
	components?: Folders<Component>;
};

/** [Lib](./src/libs/README.md) */
type Lib = {
	/** [Публичный API](./src/libs/lib-name/index.md) */
	index: "index.ts";
	/** [Core](./src/libs/lib-name/core/README.md) */
	core?: FilesOrFolder;
	/** [Utils](./src/libs/lib-name/utils/README.md) */
	utils?: FilesOrFolder;
	/** [Adapters](./src/libs/lib-name/adapters/README.md) */
	adapters?: FilesOrFolder;
};

/** [App](./src/app/README.md) */
export type App = {
	index: "index.tsx";
	css: `${string}.css`;
	/** [Providers](./src/app/providers/README.md) */
	providers?: File[];
	/** [Router](./src/app/router.md) */
	router: File;
};

/** [Область видимости](./src/README.md) */
export type Scope<R extends Route = Route> = Resources & {
	/** [Routes](./src/routes/README.md) */
	routes?: Folders<R>;
	/** [Features](./src/features/README.md) */
	features?: Folders<Feature>;
	/** [Components внутри module](./src/modules/README.md) */
	components?: Folders<Component>;
};

/** [Корень приложения](./src/README.md) */
export type Src<R extends Route = Route, A extends Omit<App, "router"> = App> = Omit<Scope<R>, "components"> & {
	/** [После миграции папка пуста или отсутствует](./src/components/README.md) */
	components?: Record<string, never>;
	/** [Main](./src/main.ts.md) */
	main: "main.ts" | "main.tsx";
	app: A;
	/** [Общие hooks](./src/logic/README.md) */
	logic?: FilesOrFolder;
	/** [UI Kit](./src/libs/ui-kit/README.md) */
	libs: Folders<Lib> & { "ui-kit"?: Lib };
};

/** [Modules, flows и byDevice](./addons/README.md) */
export type Project = { src: Src };
