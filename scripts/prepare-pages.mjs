import { copyFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

/**
 * Подготовка dist к GitHub Pages:
 * - 404.html — копия index.html для SPA-маршрутов при прямом заходе;
 * - .nojekyll — отключает обработку Jekyll и скрытие файлов с "_".
 */
const dist = resolve(process.cwd(), "dist");

await copyFile(resolve(dist, "index.html"), resolve(dist, "404.html"));
await writeFile(resolve(dist, ".nojekyll"), "");
