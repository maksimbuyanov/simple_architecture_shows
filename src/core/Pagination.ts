import { ListenerSyncExternalStorage } from "./ListenerSyncExternalStorage";

export class Pagination<T> extends ListenerSyncExternalStorage {
	private items: T[];
	private page: number;
	private pageSize: number;

	/** Текущая порция — кэш для стабильности ссылки (правило useSyncExternalStore) */
	private currentSlice: T[];

	constructor(items: T[], initialPage = 1, pageSize = 10) {
		super();
		this.items = items;
		this.pageSize = pageSize;
		this.page = this.clampPage(initialPage);
		this.currentSlice = this.computeSlice();
	}

	/** Фабрика */
	static create<T>(items: T[], initialPage = 1, pageSize = 10) {
		return new Pagination<T>(items, initialPage, pageSize);
	}

	/** Текущая порция данных (стабильная ссылка между изменениями) */
	get slice(): T[] {
		return this.currentSlice;
	}

	get currentPage(): number {
		return this.page;
	}

	get totalPages(): number {
		return Math.max(1, Math.ceil(this.items.length / this.pageSize));
	}

	get totalCount(): number {
		return this.items.length;
	}

	get hasNext(): boolean {
		return this.page < this.totalPages;
	}

	get hasPrev(): boolean {
		return this.page > 1;
	}

	next = () => {
		this.setPage(this.page + 1);
	};

	prev = () => {
		this.setPage(this.page - 1);
	};

	setPage = (page: number) => {
		const clamped = this.clampPage(page);
		if (clamped === this.page) {
			return;
		}
		this.page = clamped;
		this.commit();
	};

	/** Обновить данные (например, после загрузки) — страница сбрасывается на первую */
	setItems = (items: T[]) => {
		this.items = items;
		this.page = this.clampPage(1);
		this.commit();
	};

	private clampPage(page: number): number {
		const total = Math.max(1, Math.ceil(this.items.length / this.pageSize));
		return Math.min(Math.max(1, page), total);
	}

	private computeSlice(): T[] {
		const start = (this.page - 1) * this.pageSize;
		return this.items.slice(start, start + this.pageSize);
	}

	private commit() {
		this.currentSlice = this.computeSlice();
		this.emitChange();
	}
}
