/** [Как читать схему](./src/README.md) */
export type File = `${string}.${"ts" | "tsx" | "js" | "jsx" | "css"}`;
/** [Именованные папки](./src/README.md) */
export type Folders<T> = Record<string, T>;

/** [Составная задача](./src/tasks/README.md) */
type FunctionFolder = Record<string, File> & {
	index: "index.ts";
	types?: "types.ts";
};
/** [Файлы и локальные помощники](./src/utils/README.md) */
type FilesOrFolder = Record<string, File | FunctionFolder>;

/** [Общие ресурсы уровня](./src/README.md) */
export type Resources = {
	/** [Утилиты](./src/utils/README.md) */
	utils?: FilesOrFolder;
	/** [Действия](./src/tasks/README.md) */
	tasks?: FilesOrFolder;
	/** [Состояние](./src/storages/README.md) */
	storages?: File[];
};

/** [Приватная логика](./src/pages/component/logic/README.md) */
type Logic = Resources & {
	presenter: "presenter.ts";
};

/** [Компонент](./src/pages/component/README.md) */
export type Component = Resources & {
	index: "index.tsx";
	types?: "types.ts";
	css?: `${string}.css`;
	logic?: Logic;
	/** Прямые дети рядом с index.tsx, например "header/". */
	[child: `${string}/`]: Component;
	/** [Общие компоненты](./src/components/README.md) */
	components?: Folders<Component>;
};

/** [Страница](./src/pages/README.md) */
export type Page = Component;
/** [Фича](./src/features/README.md) */
export type Feature = Component;

/** [Библиотека и UI Kit](./src/libs/README.md) */
type Lib = {
	index: "index.ts";
	core?: FilesOrFolder;
	utils?: FilesOrFolder;
	adapters?: FilesOrFolder;
};

/** [Композиция приложения](./src/app/README.md) */
export type App = {
	index: "index.tsx";
	css: `${string}.css`;
	providers?: File[];
	router: File;
};

/** [Экраны и общие ресурсы](./src/README.md) */
export type Scope<P extends Page = Page> = Resources & {
	pages?: Folders<P>;
	features?: Folders<Feature>;
	components?: Folders<Component>;
};

/** [Корень приложения](./src/README.md) */
export type Src<P extends Page = Page, A extends Omit<App, "router"> = App> = Scope<P> & {
	/** [Запуск](./src/main.ts.md) */
	main: "main.ts" | "main.tsx";
	app: A;
	/** [Общие хуки](./src/logic/README.md) */
	logic?: FilesOrFolder;
	libs: Folders<Lib> & { "ui-kit"?: Lib };
};

/** [Расширения схемы](./addons/README.md) */
export type Project = { src: Src };
