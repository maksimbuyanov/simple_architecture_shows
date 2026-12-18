type FilesOrFolder = {
	someFunction?: File;
	anotherFunction?: { index: File; "helper-name"?: File; type?: File };
};

type Logic = {
	presenter: File;
	utils?: FilesOrFolder;
	tasks?: FilesOrFolder;
	storage?: File;
};

// Доступ между компонентами:
// - logic — только index.tsx своего уровня;
// - components/utils/tasks/storage — общие для компонента и всех его потомков;
// - дочерние и соседние компоненты — только через их публичный index.
type Component = {
	index: File;
	/** Приватная логика: импортирует только index.tsx этого компонента. */
	logic: Logic;
	/** Общие для компонента и всех его потомков папки. */
	utils?: FilesOrFolder;
	tasks?: FilesOrFolder;
	storage?: File;
	/** Дочерние компоненты рядом с index.tsx: используются только на текущем уровне. */
	"private-component"?: Component;
	"private-component2"?: Component;
	"private-component3"?: Component;
	/** Переиспользуемые компоненты: используются ниже по дереву. */
	components?: Component[];
};

type Flow = {
	storage?: Component["storage"]; // общие хранилища для всего flow
	utils?: Component["utils"]; // общие утилиты для всего flow
	tasks?: Component["tasks"]; // общие таски для всего flow
	components: Component[]; // общие компоненты для всего flow
};

type Feature = Component; // Обособленный функционал который переиспользуется между страницами

type Lib = {
	index: File;
	core?: FilesOrFolder;
	utils?: FilesOrFolder;
	adapters?: FilesOrFolder;
};

export type Src = {
	App: { index: File; css: File; providers: File[] };
	routes: (Component | Flow)[];
	features?: Feature[];
	storages?: Component["storage"];
	utils?: Component["utils"];
	tasks?: Component["tasks"];
	libs: Lib[];
};
