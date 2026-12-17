import assert from "node:assert/strict";
import test from "node:test";

import { createProject, writeFixture } from "../../tests/fixtures.js";
import { checkLibs, DEFAULT_CONFIG } from "./libs.js";

test("libs: разрешает core без React и без импорта adapters", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/libs/location/core/get-current-coordinates.ts",
		`import { getAddressByCoordinates } from "~/libs/location/core/get-address-by-coordinates";
import { request } from "~/libs/location/core/request";
import { helper } from "./helper";`,
	);

	assert.deepEqual(checkLibs(root), []);
});

test("libs: запрещает React в core", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/libs/location/core/get-current-coordinates.ts",
		`import { useState } from "react";`,
	);

	const diagnostics = checkLibs(root);

	assert.equal(diagnostics.length, 1);
	assert.equal(diagnostics[0].line, 1);
	assert.match(diagnostics[0].message, /React/);
});

test("libs: запрещает react-dom в core", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/libs/location/core/get-current-coordinates.ts",
		`import { createRoot } from "react-dom/client";`,
	);

	const diagnostics = checkLibs(root);

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /React/);
});

test("libs: запрещает импорт adapters в core (alias и относительный)", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/libs/location/core/get-current-coordinates.ts",
		`import { hook } from "~/libs/location/adapters/use-get-current-address";
import { convert } from "../adapters/convert-raw-address";`,
	);

	const diagnostics = checkLibs(root);

	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.line),
		[1, 2],
	);
	assert.match(diagnostics[0].message, /adapters/);
});

test("libs: разрешает adapters зависеть от core и от React", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/libs/location/adapters/use-get-current-address.ts",
		`import { useState } from "react";
import { getCurrentCoordinates } from "~/libs/location/core/get-current-coordinates";`,
	);

	assert.deepEqual(checkLibs(root), []);
});

test("libs: разрешает core импортировать модуль через index", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/libs/location/index.ts");
	writeFixture(
		root,
		"src/libs/location/core/get-current-coordinates.ts",
		`import { location } from "~/libs/location";`,
	);

	assert.deepEqual(checkLibs(root), []);
});

test("libs: принимает настраиваемый корень и имена папок", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/vendor/geo/impl/get-current-coordinates.ts",
		`import { hook } from "~/vendor/geo/ports/hook";
import { useState } from "react";`,
	);

	const diagnostics = checkLibs(root, "src/vendor", {
		...DEFAULT_CONFIG,
		libsRoot: "src/vendor",
		coreDir: "impl",
		adaptersDir: "ports",
	});

	assert.equal(diagnostics.length, 2);
	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.line),
		[1, 2],
	);
});

test("libs: разрешает модуль без adapters и импорт core другого libs", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/libs/location/index.ts");
	writeFixture(root, "src/libs/http/core/request.ts");
	writeFixture(
		root,
		"src/libs/location/core/get-current-coordinates.ts",
		`import { request } from "~/libs/http/core/request";`,
	);

	assert.deepEqual(checkLibs(root), []);
});

test("libs: запрещает core импортировать adapters другого libs", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/libs/location/core/get-current-coordinates.ts",
		`import { useHttp } from "~/libs/http/adapters/use-http";`,
	);

	const diagnostics = checkLibs(root);

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /adapters/);
});

test("libs: разрешает utils использовать core и adapters", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/libs/location/core/get-current-coordinates.ts");
	writeFixture(root, "src/libs/location/adapters/use-get-current-address.ts");
	writeFixture(
		root,
		"src/libs/location/utils/format-address.ts",
		`import { getCurrentCoordinates } from "../core/get-current-coordinates";
import { useGetCurrentAddress } from "../adapters/use-get-current-address";
export const formatAddress = () => [getCurrentCoordinates, useGetCurrentAddress];`,
	);

	assert.deepEqual(checkLibs(root), []);
});

test("libs: разрешает adapters использовать utils", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/libs/location/utils/format-address.ts",
		`export const formatAddress = () => "address";`,
	);
	writeFixture(
		root,
		"src/libs/location/adapters/use-get-current-address.ts",
		`import { formatAddress } from "../utils/format-address";
import { useState } from "react";
export const useGetCurrentAddress = () => [formatAddress, useState];`,
	);

	assert.deepEqual(checkLibs(root), []);
});
