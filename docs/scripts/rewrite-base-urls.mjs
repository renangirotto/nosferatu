/*
 * Prefixes root-relative `href`, `src` and `content` URLs in the built HTML
 * with the site's base path. Astro and Starlight already prefix the URLs they
 * generate, but URLs written in content or produced by library components are
 * emitted as authored — NavLogo's default `href="/"`, a demo's
 * `/components/button/`, the favicon link, an `og:image` path — and would point
 * outside the deployed site.
 *
 * Runs after `astro build`, over `docs/dist`. Relative URLs, fragments,
 * protocol-relative URLs and URLs that already carry the base are left alone.
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { base } from "../site.config.mjs";

const directory = process.argv[2] ?? "dist";
const prefix = base.replace(/\/+$/, "");

/** @param {string} path */
async function htmlFiles(path) {
	const entries = await readdir(path, { withFileTypes: true });
	/** @type {string[]} */
	const files = [];

	for (const entry of entries) {
		const entryPath = join(path, entry.name);
		if (entry.isDirectory()) files.push(...(await htmlFiles(entryPath)));
		else if (entry.name.endsWith(".html")) files.push(entryPath);
	}

	return files;
}

let rewritten = 0;

for (const file of await htmlFiles(directory)) {
	const html = await readFile(file, "utf8");
	const next = html.replace(
		/\b(href|src|content)="(\/[^"]*)"/g,
		(match, attribute, value) => {
			if (
				value.startsWith("//") ||
				value === prefix ||
				value.startsWith(`${prefix}/`)
			) {
				return match;
			}

			rewritten += 1;
			return `${attribute}="${prefix}${value}"`;
		},
	);

	if (next !== html) await writeFile(file, next);
}

console.log(`Rewrote ${rewritten} URL(s) with the ${base} base path.`);
