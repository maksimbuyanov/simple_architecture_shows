import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { transform } from "esbuild";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";

/** Декоратор или auto-accessor-поле: такие файлы oxc не понижает. */
const HAS_DECORATORS = /(^|[\s({;,])@[A-Za-z_$][\w$]*/m;
const HAS_AUTO_ACCESSOR = /\baccessor\s+[A-Za-z_$][\w$]*/;

/**
 * Vite 8 (rolldown/oxc) не транспилирует стандартные декораторы и `accessor`,
 * поэтому такие файлы понижаем esbuild-ом до oxc-обработки.
 */
function tsDecorators(): Plugin {
	return {
		name: "ts-decorators",
		enforce: "pre",
		async transform(code, id) {
			const file = id.split("?", 1)[0];

			if (
				!/\.[cm]?tsx?$/.test(file) ||
				file.endsWith(".d.ts") ||
				file.includes("/node_modules/")
			) {
				return;
			}

			if (!HAS_DECORATORS.test(code) && !HAS_AUTO_ACCESSOR.test(code)) {
				return;
			}

			const result = await transform(code, {
				loader: file.endsWith("x") ? "tsx" : "ts",
				jsx: "preserve",
				target: "es2022",
				sourcefile: file,
				sourcemap: true,
				tsconfigRaw: {
					compilerOptions: { useDefineForClassFields: true },
				},
			});

			return {
				code: result.code,
				map: result.map ? JSON.parse(result.map) : null,
			};
		},
	};
}

/**
 * База сборки. GitHub Pages публикует проект по подпути /<repo>/,
 * поэтому для Pages задаётся PUBLIC_BASE_PATH; в dev и обычной сборке — корень.
 */
const base = process.env.PUBLIC_BASE_PATH ?? "/";

// https://vite.dev/config/
export default defineConfig({
	base,
	plugins: [tsDecorators(), react()],
	resolve: {
		alias: {
			"~": fileURLToPath(new URL("./src", import.meta.url)),
		},
	},
	test: {
		include: ["src/**/*.test.{ts,tsx}", "backend/**/*.test.ts"],
	},
});
