export function observable<This extends { emitChange(): void }, T>(
	target: ClassAccessorDecoratorTarget<This, T>,
	_ctx: ClassAccessorDecoratorContext<This, T>,
): ClassAccessorDecoratorResult<This, T> {
	return {
		get(this: This): T {
			return target.get.call(this);
		},
		set(this: This, value: T): void {
			target.set.call(this, value);
			this.emitChange();
		},
	};
}
