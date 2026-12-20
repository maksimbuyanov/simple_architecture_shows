type File = `${string}.${"ts" | "tsx" | "css"}`;
type Folders<T> = Record<string, T>;

/** Функция в одном файле или в папке с собственными типами и хелперами. */
type FunctionFolder = Record<string, File> & {
	index: "index.ts";
	types?: "types.ts";
};
type FilesOrFolder = Record<string, File | FunctionFolder>;

type Resources = {
	utils?: FilesOrFolder;
	tasks?: FilesOrFolder;
	storages?: File[];
};

type Logic = Resources & {
	/** В этом файле экспортируется хук usePresenter или функция presenter. */
	presenter: "presenter.ts";
};

// Доступ между компонентами:
// - logic — только index.tsx своего уровня;
// - components/utils/tasks/storages — общие для компонента и всех его потомков;
// - дочерние и соседние компоненты — только через их публичный index.
type Component = Resources & {
	index: "index.tsx";
	types?: "types.ts";
	/** Адаптивные стили не требуют второго дерева компонентов. */
	css?: `${string}.css`;
	/** Приватную логику импортирует только index.tsx этого компонента. */
	logic?: Logic;
	/** Любое число папок рядом с index.tsx. Суффикс / отличает «header/» от полей схемы. */
	[child: `${string}/`]: Component;
	/** Переиспользуемые компоненты: используются ниже по дереву. */
	components?: Folders<Component>;
};

type SingleVersion = {
	desktop?: never;
	mobile?: never;
};

type ByDevice<T> = {
	desktop: T;
	mobile: T;
};

/** index.tsx выбирает композицию. Общие блоки и операции остаются на странице. */
type Page = Component & (SingleVersion | ByDevice<Component>);

/** flows/<name>/routes/ содержит шаги одного сценария. */
type Flow = Resources & {
	index: "index.ts";
	routes: [Page, Page, ...Page[]];
	components?: Folders<Component>;
};

/** Самостоятельная функция продукта с публичным компонентом. */
type Feature = Component;

/** modules/<name>/ группирует экраны и сценарии домена без общего index.ts. */
type DomainModule = Resources & {
	routes?: Folders<Page>;
	flows?: Folders<Flow>;
	features?: Folders<Feature>;
	components?: Folders<Component>;
};

type Lib = {
	index: "index.ts";
	core?: FilesOrFolder;
	utils?: FilesOrFolder;
	adapters?: FilesOrFolder;
};

type App = {
	index: "index.tsx";
	css: `${string}.css`;
	providers: File[];
	/** При разных переходах app выбирает одну из двух схем навигации. */
	router: File | ByDevice<File>;
};

export type Src = Resources & {
	main: "main.tsx";
	app: App;
	/** Общие хуки приложения без собственного компонента. */
	logic?: FilesOrFolder;
	routes?: Folders<Page>;
	flows?: Folders<Flow>;
	modules?: Folders<DomainModule>;
	features?: Folders<Feature>;
	components?: Folders<Component>;
	/** UI Kit подключается как внешняя библиотека через libs/ui-kit/index.ts. */
	libs: Folders<Lib> & { "ui-kit"?: Lib };
};

type Application = { src: Src };

/** При независимых сборках у каждого приложения своё дерево src. */
export type Project =
	| (SingleVersion & Application)
	| (ByDevice<Application> & { src?: never });
