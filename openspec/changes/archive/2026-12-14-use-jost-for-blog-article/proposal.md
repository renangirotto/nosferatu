# Proposal

## Why

`BlogArticle` prose is supposed to read in the library's article font, but `--nf-font-family-blog-post` still names Plus Jakarta Sans. We want to use [Jost](https://fontsource.org/fonts/jost) instead, and the documentation currently tells consumers to configure font families with names the Fontsource API does not recognise: its family names do not carry the `Variable` suffix that the npm packages and their CSS use.

This aligns the default article font with the chosen typeface and makes the documented `name` values match what `fontProviders.fontsource()` actually resolves.

## What Changes

- **BREAKING — the default `--nf-font-family-blog-post` stack changes.** `typography.css` will name `"Jost Variable", "Jost"` before the existing system sans stack in place of `"Plus Jakarta Sans Variable", "Plus Jakarta Sans"`. `BlogArticle` already reads that property and keeps its layout and markup unchanged. A consumer that relied on the library's default naming and loaded Plus Jakarta Sans will need Jost, or an override of the property, to keep that appearance.
- **The optional Fontsource peer dependency follows the typeface.** `@fontsource-variable/plus-jakarta-sans` is replaced by `@fontsource-variable/jost`; the library still installs neither, lists both `@fontsource-variable/outfit` and `@fontsource-variable/jost` as optional peers, and ships no font file.
- **The docs switch their BlogArticle font from Plus Jakarta Sans to Jost.** The Astro font configuration declares the Jost family with the same weight range, italic style and fallback, and the docs package and examples replace the Plus Jakarta Sans Fontsource import and text references with Jost.
- **Fontsource API family names lose the `Variable` suffix in configuration.** The Astro font configuration in the docs site and in the typography page's copyable snippet use `name: "Outfit"`, `name: "Jost"` and `name: "Geist Mono"`. The published CSS stacks keep `"* Variable"` first and the static family second, because those are the family names the npm packages' `@font-face` rules actually publish; the correction applies only to the `name` field read by the Fontsource provider.
- **Documentation and specifications follow the font.** The typography and BlogArticle pages, README install and import instructions, and the affected library and documentation spec deltas name Jost rather than Plus Jakarta Sans.

Consumer-visible and breaking for the published default stack: a project that configured nothing keeps its system fallback, and a project with its own `--nf-font-family-blog-post` override is unaffected, but a project relying on the library's named article font sees Jost instead of Plus Jakarta Sans.

## Capabilities

### New Capabilities

None. The change updates the existing font, layout, package and documentation contracts rather than adding a capability.

### Modified Capabilities

- `library-styles`: the "Base font families are named, never loaded" requirement names Jost as the article family and updates the associated package and rendering scenarios.
- `library-package`: the "Fonts are an optional peer dependency" requirement replaces the Plus Jakarta Sans package with the Jost package.
- `library-layouts`: the `BlogArticle` font requirement's scenarios name Jost and use the Fontsource API family names in the Astro configuration.
- `documentation-site`: the typography, styles, layout-page and docs-font requirements name Jost, point at the Jost package, and require the documented Astro `name` values to be Fontsource API family names without the `Variable` suffix.

## Non-goals

- No change to the Outfit or Geist Mono families, their stacks, their packages or their purposes.
- No change to `BlogArticle.astro` markup or styles beyond the font stack it already resolves through `--nf-font-family-blog-post`; its weights, line-height, links and other typography are out of scope.
- No change to the docs site's general Outfit interface font or Geist Mono code font; Jost is the article prose font only.
- No change to cascade layers, custom-property names, exports, the published file list, or the library's no-font-files promise.
- No new font-loading helper, no automatic Fontsource installation, and no hosted-font fallback.
- No new `Variable`-suffixed family names in Astro `name` fields, and no removal of the `Variable` family names from the CSS stacks or npm package names.

## Impact

- [`packages/ui/src/styles/typography.css`](../../../packages/ui/src/styles/typography.css) — the `--nf-font-family-blog-post` stack.
- [`packages/ui/package.json`](../../../packages/ui/package.json) — optional peer dependency and metadata swap.
- [`packages/ui/README.md`](../../../packages/ui/README.md) — font name and package install/import examples.
- [`docs/astro.config.mjs`](../../../docs/astro.config.mjs) — Jost family and Fontsource API family names.
- [`docs/package.json`](../../../docs/package.json) and `pnpm-lock.yaml` — replace the Plus Jakarta Sans package with Jost.
- [`docs/src/content/docs/typography.mdx`](../../../docs/src/content/docs/typography.mdx) — font table, Astro configuration snippet, package instructions, example text and Fontsource naming explanation.
- [`docs/src/content/docs/layouts/blog-article.mdx`](../../../docs/src/content/docs/layouts/blog-article.mdx) and [`docs/src/pages/examples/blog-article.astro`](../../../docs/src/pages/examples/blog-article.astro) — article font name and example text.
- [`docs/src/pages/examples/typography.astro`](../../../docs/src/pages/examples/typography.astro) — package-route import.
- `openspec/specs/library-styles/spec.md`, `library-package/spec.md`, `library-layouts/spec.md`, and `documentation-site/spec.md` via the deltas in this change.
