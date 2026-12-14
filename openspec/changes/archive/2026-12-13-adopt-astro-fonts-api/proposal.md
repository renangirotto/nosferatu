# Proposal

## Why

The library names three typefaces and loads none of them: `typography.css` publishes `--nf-font-family`, `--nf-font-family-blog-post` and `--nf-font-family-code-blog-post`, and a consumer who wants the real fonts has to install three Fontsource packages and remember to import them — in a layout, in `astro.config.mjs`, or nowhere at all and get the system stack. Astro 7 ships a **stable** Fonts API (`fonts` in `astro.config.mjs`, `fontProviders.fontsource()`, the `<Font>` component) that downloads the files at build time, self-hosts them, picks the subsets and weights actually declared, emits a `preload` link, and generates a metric-adjusted fallback family so the swap does not shift layout. None of that is reachable by importing a Fontsource stylesheet.

Typography is also the one area of the library whose documentation has outgrown its home: [`styles.mdx`](../../../docs/src/content/docs/styles.mdx) carries roughly 145 lines of type-scale and font material next to the palette, shadows, spacing and migration notes, and it is the page a reader lands on when they are looking for tokens, not for how to get Outfit onto their page.

## What Changes

- **`BlogArticle` adopts the Astro Fonts API.** When the consumer's `astro.config.mjs` declares a family against one of the library's three `cssVariable` names, the layout renders Astro's `<Font>` for that family itself, inside the `<BaseHead>` it already composes. A consumer using `BlogArticle` therefore gets the fonts with no import line of their own. When nothing is declared, the layout renders nothing and the page keeps the system stacks — the current behaviour.
- **The layout never renders a family the consumer did not configure**, because `<Font>` throws when its `cssVariable` is unregistered. Each of the three families is gated separately, so a consumer can supply only the article font and leave code in its system monospace.
- **No published stylesheet changes.** `typography.css` keeps naming the families and loading nothing; the consumer's Astro build writes an unlayered `:root { --nf-font-family: … }` that wins over the library's layered default, which is the layer precedence the library already guarantees.
- **No dependency, export or tarball change.** Nothing moves into `dependencies`; the three Fontsource packages stay optional peer dependencies for consumers who prefer the import route; no new public file is published, so the packed file list is unchanged.
- **The documentation site migrates to the Fonts API** and stops importing the Fontsource packages through Starlight's `customCss`. Starlight owns `<head>`, so the site gains a `Head` component override that renders the three `<Font>` tags. The site still serves the fonts from its own origin and still feeds its theme from `--nf-font-family` and `--nf-font-family-code-blog-post`.
- **Typography documentation moves to its own page.** A new page at `/typography/` owns the three families, the weight, the fluid type scale, opting in, substituting a font, and opting out; it shows the `astro.config.mjs` configuration, the `BlogArticle` behaviour, the `<Font>` snippet for consumers who do not use the layout, and the Fontsource-package alternative. The styles page keeps the stylesheet table, the layer order, the tokens, the palette, the shadows and the migration note, and links to the new page where it used to carry the type material.

Consumer-visible, non-breaking: a project that configures fonts now sees `@font-face` rules and preload links appear in a `BlogArticle` page's `<head>`, and the docs site grows a page and drops three `customCss` entries. A project that configures nothing sees byte-for-byte today's output.

## Capabilities

### New Capabilities

<!-- None. The fonts contract extends the existing layout, style, package and documentation capabilities. -->

### Modified Capabilities

- `library-layouts`: `BlogArticle`'s font requirement gains the Fonts API integration — it requests the three families through Astro's `<Font>` when the consumer configured them, per family, and renders no font markup when none is configured.
- `library-styles`: the "Base font families are named, never loaded" requirement is narrowed from "the library loads nothing" to "the library's **stylesheets** load nothing", and states that the layout surfaces may hand the families to the consumer's own Astro font configuration instead.
- `library-package`: the "Shipped source resolves without consumer configuration" requirement is extended to permit Astro build-time module specifiers (`astro:assets` and the fonts virtual module) in published source, alongside bare declared dependencies and relative paths.
- `documentation-site`: a new typography page requirement; the styles page requirement loses ownership of the type scale and the fonts; the docs-fonts requirement changes from installing and importing Fontsource packages to configuring the Fonts API behind a `Head` override; the `BlogArticle` layout page scenarios that describe which font the example renders are restated against the Fonts API.

## Non-goals

- **No font dependencies.** The three Fontsource packages stay in `peerDependencies` + `peerDependenciesMeta.optional` and are not installed for a consumer. `dependencies` stays `iconoir` only.
- **No font binaries and no `@font-face` in the library.** Nothing under `packages/ui` gains a `.woff2`, a font-host URL or a `@font-face` rule; the files are fetched by the consumer's build and hashed into their own output.
- **No new public export path.** No `astro-nosferatu/fonts` helper that returns a `fonts` array, and no widening of `exports`. Consumers copy the configuration snippet from the docs.
- **No change to `BaseHead`, `BaseHtml` or any other layout.** `BaseHead` keeps its `<slot />` and its documented promise that it loads no font; only `BlogArticle` gains the integration.
- **No change to any component**, to the cascade layer order, or to the set of published files.
- **No automatic configuration.** The library cannot write a consumer's `astro.config.mjs`; a consumer who never declares a family keeps today's rendering.
- **No hosted-font fallback.** Nothing in the library or the docs requests a font from a third-party host at page-view time; the build may fetch from Fontsource, and the built site serves its own copies.

## Impact

- [`packages/ui/src/layouts/BlogArticle.astro`](../../../packages/ui/src/layouts/BlogArticle.astro) — composes Astro's `<Font>` into the existing `<BaseHead>`, gated on the consumer's configuration.
- [`docs/astro.config.mjs`](../../../docs/astro.config.mjs) — a `fonts` array replaces the three Fontsource entries in `customCss`; the sidebar gains a Typography link.
- `docs/src/components/Head.astro` — new Starlight `Head` override rendering the three `<Font>` tags.
- [`docs/src/content/docs/styles.mdx`](../../../docs/src/content/docs/styles.mdx) — the `Typography` and `Fonts` sections leave; the page keeps a pointer and the stylesheet table row.
- New `docs/src/content/docs/typography.mdx` — the configuration, usage, layout behaviour, snippet and alternatives.
- [`docs/src/content/docs/layouts/blog-article.mdx`](../../../docs/src/content/docs/layouts/blog-article.mdx) — the fonts section describes the new behaviour and links to the typography page.
- `docs/src/pages/examples/typography.astro` — unchanged, and it keeps importing the Fontsource packages, because it is the live demonstration of the package route on a page that renders no `Font`.
- `docs/package.json` — unchanged: the three `@fontsource-variable/*` entries stay for that example page, so the repository exercises both routes.
- Consumers — a `BlogArticle` page gains `@font-face` and preload markup once they configure fonts; nothing changes for consumers who do not.
