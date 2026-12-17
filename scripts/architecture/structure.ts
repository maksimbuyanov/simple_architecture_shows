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

type Component = {
	index: File;
	logic: Logic;
	utils?: FilesOrFolder;
	tasks?: FilesOrFolder;
	storage?: File;
	"private-component"?: Component;
	"private-component2"?: Component;
	"private-component3"?: Component;
	components?: Component[];
};

type Flow = {
	storage?: Component["storage"]; // общие хранилища для всего flow
	logic?: Component["logic"]; // общая логика для всего flow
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

type Src = {
	App: { index: File; css: File; providers: File[] };
	routes: (Component | Flow)[];
	features?: Feature[];
	storages?: Component["storage"];
	utils?: Component["utils"];
	tasks?: Component["tasks"];
	libs: Lib[];
};
