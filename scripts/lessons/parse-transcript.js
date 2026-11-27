#!/usr/bin/env node
/**
 * Достаёт реплики из HTML-выгрузки субтитров YouTube (`transcript.html`)
 * и печатает их простым текстом или JSON.
 *
 * Использование:
 *   node scripts/lessons/parse-transcript.js docs/lessons/lesson_3/transcript.html
 *   node scripts/lessons/parse-transcript.js docs/lessons/lesson_3/transcript.html --json
 *   node scripts/lessons/parse-transcript.js transcript.html --json > transcript.json
 *
 * Структура выгрузки однотипна: каждый сегмент — это
 * `<transcript-segment-view-model>` с таймкодом, подписью «N секунд» и текстом.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SEGMENT =
	/<transcript-segment-view-model\b[^>]*>([\s\S]*?)<\/transcript-segment-view-model\s*>/g;
const TIMECODE = /<div>\s*(\d{1,2}:\d{2}(?::\d{2})?)\s*<\/div>/;
const TEXT = /<span[^>]*>([\s\S]*?)<\/span\s*>/;

const HTML_ENTITIES = {
	"&amp;": "&",
	"&lt;": "<",
	"&gt;": ">",
	"&quot;": '"',
	"&#39;": "'",
	"&nbsp;": " ",
};

const USAGE = `Использование: node scripts/lessons/parse-transcript.js <transcript.html> [--json]`;

/** HTML-сущности и вложенные теги схлопываются в один пробел */
export function normalizeText(value) {
	return value
		.replace(
			/&(?:amp|lt|gt|quot|#39|nbsp);/g,
			(entity) => HTML_ENTITIES[entity],
		)
		.replace(/<[^>]+>/g, " ")
		.replace(/\s+/g, " ")
		.trim();
}

export function timecodeToSeconds(timecode) {
	const parts = timecode.split(":").map(Number);
	return parts.reduce((total, part) => total * 60 + part, 0);
}

export function parseTranscript(html) {
	const segments = [];

	for (const match of html.matchAll(SEGMENT)) {
		const body = match[1];
		const timecode = body.match(TIMECODE)?.[1];
		const text = body.match(TEXT)?.[1];
		const normalized = text === undefined ? "" : normalizeText(text);
		if (!timecode || normalized.length === 0) {
			continue;
		}

		segments.push({
			time: timecode,
			seconds: timecodeToSeconds(timecode),
			text: normalized,
		});
	}

	return segments;
}

function formatSegment(segment) {
	return `${segment.time} ${segment.text}`;
}

function main() {
	const args = process.argv.slice(2);
	const json = args.includes("--json");
	const input = args.find((arg) => !arg.startsWith("--"));

	if (!input) {
		console.error(USAGE);
		process.exitCode = 1;
		return;
	}

	let html;
	try {
		html = readFileSync(input, "utf8");
	} catch (error) {
		console.error(`Не удалось прочитать ${input}: ${error.message}`);
		process.exitCode = 1;
		return;
	}

	const segments = parseTranscript(html);
	if (segments.length === 0) {
		console.error(
			`В ${input} не найдено ни одного сегмента: проверьте, что это выгрузка субтитров YouTube.`,
		);
		process.exitCode = 1;
		return;
	}

	if (json) {
		console.log(JSON.stringify(segments, null, 2));
		return;
	}

	for (const segment of segments) {
		console.log(formatSegment(segment));
	}
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	main();
}
