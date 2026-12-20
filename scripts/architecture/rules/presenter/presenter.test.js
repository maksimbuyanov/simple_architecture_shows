import assert from "node:assert/strict";
import test from "node:test";

import { createProject, writeFixture } from "../../tests/fixtures.js";
import { checkPresenter } from "./presenter.js";

test("presenter: не требуется компоненту, который только рендерит пропсы", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/simple/index.tsx",
		`export function Simple({ title, children }: { title: string; children: React.ReactNode }) {
	return <section><h1>{title}</h1>{children}</section>;
}`,
	);
	writeFixture(
		root,
		"src/routes/without-props/index.tsx",
		"export function WithoutProps() { return <div />; }",
	);

	assert.deepEqual(checkPresenter(root), []);
});

test("presenter: разрешает условный рендеринг и отображение списков", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/result/index.tsx",
		`export function Result({ status, items, total }: { status: string; items: string[]; total: number }) {
	if (status === "pending") return <div>Загрузка</div>;
	if (status === "error") return <div>Ошибка</div>;
	if (status === "success" && items.length === 0) return null;
	return <div>{items.map((item) => <span key={item}>{item}</span>)}{total > 1 && <button>Ещё</button>}</div>;
}`,
	);

	assert.deepEqual(checkPresenter(root), []);
});

test("presenter: принимает подготовку данных через usePresenter и presenter", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/with-hook/index.tsx",
		`export function WithHook(props: { value: string }) {
	const { value, onChange } = usePresenter(props);
	return <input value={value} onChange={onChange} />;
}`,
	);
	writeFixture(
		root,
		"src/routes/with-utility/index.tsx",
		"export const WithUtility = (props: { value: string }) => <div>{presenter(props).value}</div>;",
	);

	assert.deepEqual(checkPresenter(root), []);
});

test("presenter: находит вычисления внутри компонента", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/my-component/index.tsx",
		`export function MyComponent(props: { values: string[] }) {
	const isEmpty = props.values.every(Boolean);
	return <div>{String(isEmpty)}</div>;
}`,
	);

	const diagnostics = checkPresenter(root);
	assert.equal(diagnostics.length, 1);
	assert.equal(diagnostics[0].file, "src/routes/my-component/index.tsx");
	assert.equal(diagnostics[0].line, 2);
	assert.match(diagnostics[0].message, /MyComponent/);
});

test("presenter: разрешает инлайн-стрелку, которая только пробрасывает событие", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/chip/index.tsx",
		`export function Chip({ genre, state, onSelect }: { genre: string; state: boolean; onSelect: (genre: string, state: boolean) => void }) {
	return <button onChange={() => onSelect(genre, !state)} />;
}`,
	);

	assert.deepEqual(checkPresenter(root), []);
});

test("presenter: находит преобразования данных и обработчики с блоком кода", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/first/index.tsx",
		"export function First(props: { title?: string }) { return <div>{props.title?.trim()}</div>; }",
	);
	writeFixture(
		root,
		"src/routes/second/index.tsx",
		"export function Second(props: { onSelect: () => void }) { return <button onClick={() => { props.onSelect(); }} />; }",
	);

	assert.equal(checkPresenter(root).length, 2);
});

test("presenter: находит вспомогательные функции в index.tsx", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/with-helper/index.tsx",
		`function format(value: string) { return value.trim(); }
export function WithHelper(props: { value: string }) { return <div>{format(props.value)}</div>; }`,
	);

	const diagnostics = checkPresenter(root);
	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /WithHelper/);
});

test("presenter: находит логику даже при наличии презентера", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/mixed/index.tsx",
		`export function Mixed(props: { value: number }) {
	const view = usePresenter(props);
	const doubled = view.value * 2;
	return <div>{doubled}</div>;
}`,
	);

	assert.equal(checkPresenter(root).length, 1);
});

test("presenter: не применяется к legacy core", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/core/legacy/index.tsx",
		"export function Legacy(props: { values: string[] }) { const size = props.values.length; return size; }",
	);

	assert.deepEqual(checkPresenter(root, "src"), []);
});

test("presenter: разрешает headless-компоненту вызвать usePresenter и вернуть null", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/data-listener/index.tsx",
		`import { usePresenter } from "./logic/usePresenter";
export function DataListener() {
	usePresenter();
	return null;
}`,
	);

	assert.deepEqual(checkPresenter(root), []);
});
