import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

export function createProject(t) {
	const root = mkdtempSync(path.join(tmpdir(), "architecture-check-"));
	mkdirSync(path.join(root, "src"), { recursive: true });
	t.after(() => rmSync(root, { recursive: true, force: true }));
	return root;
}

export function writeFixture(root, file, content = "") {
	const target = path.join(root, file);
	mkdirSync(path.dirname(target), { recursive: true });
	writeFileSync(target, content);
	return target;
}
