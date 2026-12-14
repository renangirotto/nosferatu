# Tasks

## 1. Library — article font and package metadata

- [x] 1.1 In [`packages/ui/src/styles/typography.css`](../../../packages/ui/src/styles/typography.css), change only the family entries of `--nf-font-family-blog-post` to `"Jost Variable", "Jost"`, keeping the system fallback stack and every other property untouched. Do not edit `BlogArticle.astro`; it already resolves this property. Verify: the `:root` block shows the Jost stack and `packages/ui` contains no Plus Jakarta Sans reference.
- [x] 1.2 In [`packages/ui/package.json`](../../../packages/ui/package.json), replace `@fontsource-variable/plus-jakarta-sans` with `@fontsource-variable/jost` in both `peerDependencies` and `peerDependenciesMeta`, keeping its `^5.3.0` range and `"optional": true`, with no change to `dependencies` or the Astro peer. Verify: the manifest names exactly `@fontsource-variable/outfit`, `@fontsource-variable/jost` and `@fontsource-variable/geist-mono` as optional font peers and no Plus Jakarta Sans package.
- [x] 1.3 Update the font name and the install/import examples in [`packages/ui/README.md`](../../../packages/ui/README.md) from Plus Jakarta Sans and `@fontsource-variable/plus-jakarta-sans` to Jost and `@fontsource-variable/jost`. Verify: the README names Jost for `BlogArticle` prose and contains no Plus Jakarta Sans reference.

## 2. Docs site — font configuration and dependencies

- [x] 2.1 Update [`docs/astro.config.mjs`](../../../docs/astro.config.mjs): replace the Plus Jakarta Sans font entry with Jost, keeping `cssVariable: "--nf-font-family-blog-post"`, `weights: ["200 800"]`, `styles: ["normal", "italic"]`, `subsets: ["latin"]` and the existing system fallbacks; set the three `name` fields to `"Outfit"`, `"Jost"` and `"Geist Mono"`. Verify: the config has no `Variable` suffix in any `name` field and the three entries match those API family names.
- [x] 2.2 Replace the docs dependency `@fontsource-variable/plus-jakarta-sans` with `@fontsource-variable/jost`, refresh `pnpm-lock.yaml`, and change the matching import in [`docs/src/pages/examples/typography.astro`](../../../docs/src/pages/examples/typography.astro). Verify: `docs/package.json` and the lockfile contain Jost and no Plus Jakarta Sans package, the example imports Jost, and `pnpm install --frozen-lockfile` completes.
- [x] 2.3 Update the prose in [`docs/src/pages/examples/blog-article.astro`](../../../docs/src/pages/examples/blog-article.astro) so its article-font example says Jost rather than Plus Jakarta Sans. Verify: the page contains no Plus Jakarta Sans reference.

## 3. Docs — typography and layout pages

- [x] 3.1 In [`docs/src/content/docs/typography.mdx`](../../../docs/src/content/docs/typography.mdx), update the font table row (Jost, with its shipped stack), the "Plus Jakarta Sans is requested with italic" note, the package-manager line, the import lines and the example paragraph so all name Jost and `@fontsource-variable/jost`. Verify: the page no longer names Plus Jakarta Sans, the stack names `Jost Variable` and `Jost`, and the install/import examples use `@fontsource-variable/jost`.
- [x] 3.2 In the same page, update the Astro configuration snippet to declare the Jost entry and use `name: "Outfit"`, `name: "Jost"` and `name: "Geist Mono"`; replace the paragraph about the `Variable` retry with an explanation that Fontsource API names omit the suffix while the npm/CSS stacks keep `* Variable`. Verify: the snippet matches `docs/astro.config.mjs`, no `name` in it ends with `Variable`, and the stacks it shows still start with the variable family names.
- [x] 3.3 Update [`docs/src/content/docs/layouts/blog-article.mdx`](../../../docs/src/content/docs/layouts/blog-article.mdx) where the article font is named, replacing Plus Jakarta Sans with Jost. Verify: the page names Jost and contains no Plus Jakarta Sans reference.

## 4. Integration verification

- [x] 4.1 With `pnpm dev`, open the docs typography page and `/examples/blog-article/`; verify the docs configuration snippet's `name` values omit `Variable`, the article paragraph's computed font resolves to Jost, its code to Geist Mono and its heading to Outfit, and the network panel requests the font files from the docs site's own origin. Verify: the rendered docs and page content match those observations.
- [x] 4.2 Final verification: run `pnpm build`, `pnpm pack:check`, `pnpm --filter docs check`, `pnpm lint`, `pnpm format:check` and `openspec validate use-jost-for-blog-article`. Verify: the build succeeds, the built BlogArticle example carries the Jost `@font-face` and no font-resolution error; `pnpm pack:check` lists only the existing published files, no font binaries and no `plus-jakarta-sans` peer; the check, lint, format and validate commands pass; and a final search of `packages/` and `docs/` finds no Plus Jakarta reference and no `Variable` suffix in any Astro font `name` field.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Note in the release notes that the default `--nf-font-family-blog-post` family changed from Plus Jakarta Sans to Jost, that consumers can override the property to keep the old face, and that Fontsource configuration `name` values no longer use the `Variable` suffix.
