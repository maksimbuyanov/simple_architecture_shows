import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

/**
 * Отдельная сборка Service Worker («локальный backend»).
 * Результат — public/sw.js: dev-сервер отдаёт его как есть,
 * а при основной сборке он копируется в dist.
 */
export default defineConfig({
	resolve: {
		alias: {
			"~": fileURLToPath(new URL("./src", import.meta.url)),
		},
	},
	build: {
		outDir: "public",
		emptyOutDir: false,
		target: "es2023",
		lib: {
			entry: fileURLToPath(new URL("./src/backend/sw.ts", import.meta.url)),
			formats: ["es"],
			fileName: () => "sw.js",
		},
	},
});
