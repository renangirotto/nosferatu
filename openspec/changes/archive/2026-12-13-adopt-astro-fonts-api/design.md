# Design

## Context

See [proposal.md](proposal.md) for motivation. The constraints that shape this design come from the specs, the repository invariants, and four behaviours of `astro@7.4.1` that were read from the installed package rather than assumed:

- **The Fonts API is stable.** `fonts` sits at the top of `AstroUserConfig` with `@version 6.0.0` and no `experimental` flag. `fontProviders` exports `adobe, bunny, fontshare, fontsource, google, googleicons, local, npm`.
- **The generated variable is an unlayered `:root` rule.** `MinifiableCssRenderer.generateCssVariable` emits `:root { <key>: <values>; }`, and the values are `[family.uniqueName, ...optimizedFallbacks]` (`collect-component-data.js`). `Font.astro` injects it as `<style set:html={data.css}>` plus `preload` links.
- **The internal module is always resolvable.** `fontsPlugin` is registered unconditionally by the assets integration, and its `resolveId`/`load` hooks answer for `virtual:astro:assets/fonts/internal` whether or not `fonts` is configured — in the unconfigured case it loads `new Map([])`. The map is populated in `buildStart`, before any module is loaded.
- **`<Font>` throws when unconfigured.** `componentDataByCssVariable.get(cssVariable)` returning nothing raises `FontFamilyNotFound`. Rendering it speculatively is therefore not an option.

Two facts about this repository matter as much:

- `BlogArticle` already composes `BaseHtml` and `BaseHead`, and `BaseHead` ends with `<slot />`. A layout can pass `<Font>` as a child of `BaseHead` and it lands inside `<head>`, which is the same integration point a consumer would use.
- A consumer of `BlogArticle` has no way to inject into that head today: the layout fills `BaseHtml`'s `head` slot with `BaseHead` and exposes no head slot of its own. Leaving the integration to the consumer would mean adding a slot or a prop before a snippet were even possible.

## Goals / Non-Goals

**Goals:**

- A consumer who declares the three families in `astro.config.mjs` gets them in an article document with no further edit, and a consumer who declares nothing gets today's output and no build error.
- The library's stylesheets stay exactly as they are: the layout changes, the cascade does not.
- The docs site becomes the reference consumer of the configuration route, so the page's snippet is the page's own implementation.
- The typography page is the single home for type; the styles page keeps only what belongs to stylesheets and tokens.

**Non-Goals:**

- No public helper returning a `fonts` array, no new export path, no integration. That is E4 in the exploration and needs its own change.
- No font acquisition of our own: no vendored `.woff2`, no `local()` provider guidance, no font-host URL.
- No support for Astro < 6, where `fonts` does not exist. The peer range is already `^7.0.0`.

## Decisions

### D1 — The layout asks Astro what was configured, instead of being told

`BlogArticle` imports `Font` and `fontData` from `astro:assets` and renders `<Font cssVariable="…" />` only for a name present in `fontData`. `fontData` is a documented export of `astro:assets` in Astro's public `client.d.ts`, typed `Record<CssVariable, FontData[]>`, and it is built from the same `fontFamilyAssets` as the map `Font` reads (`collectFontData` and `collectComponentData` run over one list in one pass), so the layout cannot disagree with the component about whether a family exists.

`astro:assets` also narrowed `CssVariable` to the names the consumer configured, so the layout passes its three names through a `CssVariable` assertion; the runtime filter is what makes that sound, because a name is only rendered when Astro already has data for it.

An earlier draft of this design used `virtual:astro:assets/fonts/internal` instead. That module works, but it has no type declaration anywhere in Astro's published types except its own `constants.d.ts` — `syncFonts` only injects a `CssVariable` augmentation into `astro:assets`, and only when fonts are configured — so importing it would have been a `TS2307` in every type-checked project, including a consumer running `astro check`. The public export removes that entire class of failure.

Alternatives, and why they lost:

- **A prop on the layout** (`configuredFonts`, `fonts`): the only way to honour it is for the consumer to set it, which is exactly the "consumer does it themselves" the proposal set out to remove. A default of `true` is a build error for every consumer who has not configured fonts.
- **Render `<Font>` unconditionally**: correct for configured projects and a hard `FontFamilyNotFound` failure for everyone else.
- **Try/catch around the render**: Astro has no expression that catches a component's throw during render; the error surfaces from the component module, not from a call the layout can wrap.
- **A custom Astro integration** owned by the library: it would let us read `settings.config.fonts` through a `config:setup` hook, and it would also be a new public surface (an `astro-nosferatu/integration` import and a consumer-side `integrations: []` entry), which is the E4 direction explicitly out of scope.
- **`astro/assets/fonts/runtime.js`**, a public subpath exporting the same `fontData`: works and is typed, but it drags the runtime font-URL resolver — an SSR concern — into a prerendered layout, for no gain over the `astro:assets` export.

The cost is a dependency on how Astro populates `fontData` for a prerendered page, addressed under Risks.

### D2 — Three separate gates, one preload each

Each family is gated on its own name, so a project that declares only the article family loads only that one and the two others fall back. The general and article families are rendered with `preload`; the code family is not, because it is used for inline code and occasional blocks rather than first paint, and a preload is a promise the browser has to keep.

### D3 — The `cssVariable` names are the public contract

The library's three property names are the integration surface: a consumer who declares `Outfit Variable` under `--font-site` is not picked up, and the layout keeps its fallbacks. This keeps the contract to a name the library already publishes, needs no new option, and is stated as a scenario in both `library-layouts` and the typography page.

### D4 — The cascade is untouched, and that is the point

Astro writes the family unlayered. `typography.css` declares its stacks inside `nosferatu.typography`. Unlayered CSS beats every layer, so the consumer's configured family wins over the library's default with no specificity and no `!important` — invariant 3 ("unlayered consumer CSS must keep winning") doing precisely the job it was specified for. The layout's scoped styles are unchanged: they keep reading `--nf-font-family-blog-post` and `--nf-font-family-code-blog-post`, which now resolve to the configured families instead of to the system stacks.

Consequence worth recording: a consumer who sets `--nf-font-family` in their own unlayered CSS _and_ configures a family to the same name has two unlayered declarations, and document order decides. The typography page warns about it.

### D5 — The docs site migrates, with a head override

Starlight renders `<head>`, and its `Head` component is an overridable slot in its component map (`Head?: string`). The override replaces the component entirely, so it must re-render Starlight's own head tags — `Astro.locals.starlightRoute.head` mapped to tags — and then render the three `<Font>` tags. `customCss` loses its three `@fontsource-variable/*` entries, which is what stops the site loading the fonts twice; `theme.css` keeps feeding `--sl-font` and `--sl-font-mono` from the library's properties, so the site still takes its families from the library rather than from names of its own.

The override is gated the same way the layout is: it asks only for families the build produced, so removing the `fonts` array to check the unconfigured path still builds the site instead of failing on `/404` with `FontFamilyNotFound`. That failure is what the first attempt at task 4.3 produced, and it is the reason the guard is not optional — an unconditional `<Font>` anywhere, in the library or in the docs, breaks an unconfigured build.

The three `@fontsource-variable/*` packages stay in `docs/package.json`: `examples/typography.astro` imports them directly to demonstrate the package route and report computed font values on a page that renders no `<Font>`. That page is the second route's live example, which is a feature rather than a leftover; it is also why the docs spec's "the fonts are configured, not imported" scenario is written against the stylesheet list, not the manifest.

### D6 — The docs page split

A new `docs/src/content/docs/typography.mdx` at `/typography/`. Top-level sidebar links are manual in `astro.config.mjs`, so it gets an entry beside Styles. `styles.mdx` loses its `## Typography` and `## Fonts` sections (roughly lines 355–498) and keeps its stylesheet table, layer diagram, token tables, palette, shadows, migration note and theming; the typography row of the table and the place the sections were both link to the new page. `layouts/blog-article.mdx` gains the layout-behaviour paragraph and links to the typography page for the configuration.

### D7 — What the docs site proves, and what the tasks verify

`pnpm build` is the real check that the virtual import resolves and that the fonts are fetched and emitted; the network panel on the built site is the check that the files come from the site's own origin under `/_astro/fonts/`; the computed `font-family` of a paragraph is the check that the values reached CSS. The unconfigured path needs its own pass, because it is the one that can break loudly: temporarily removing the `fonts` array must still build and still render in the system stacks, which is the behaviour the four new `library-layouts` and `library-styles` scenarios describe. `pnpm pack:check` must list the same files as before, since this change publishes no new file.

One inaccuracy this change corrects: the current docs spec says the `BlogArticle` example page renders in the three fonts "because the docs site installs the font packages", but that page is a standalone document that imports neither Starlight's `customCss` nor any font package — its own prose admits it falls back to system fonts. With the layout requesting the families, the scenario becomes true for the first time rather than staying an aspiration, the same kind of correction the archived `add-base-fonts` design recorded for slot-scoped styling.

## Risks / Trade-offs

- **The gate depends on Astro populating `fontData` for a prerendered page.** If a future Astro release stops serialising `fontData` into a static build, the layout would quietly render no font at all. → Mitigation: the docs build is the canary, and task 4.4 asserts the computed family on a built page, so a silent regression fails the verification rather than shipping. The failure is also visible in the built head — the `@font-face` rules and preload links disappear. If it ever happens, the fallback is the `virtual:astro:assets/fonts/internal` map with a type suppression, a one-line change.
- **`CssVariable` is narrowed to the consumer's configured names.** The layout passes three fixed names through an assertion, which is unsound in isolation. → Mitigation: the assertion is only ever applied to a name already present in `fontData`, so what is asserted is what the build already proved; and no type error can reach a consumer who configured different names, because the check is a runtime filter rather than a compile-time requirement.
- **Build-time network for the `fontsource` provider.** The docs build now fetches metadata from `api.fontsource.org` and files from Fontsource's CDN, cached on disk by Astro. → Mitigation: record it in the tasks as an expected first-build cost; the cache makes later builds offline-friendly; `fontProviders.npm()` with the already-installed packages is the fallback if CI must stay air-gapped, and changing the provider touches one line of the docs config.
- **Loading the fonts twice on a migrated site.** A consumer who both keeps the `@fontsource` imports and configures the families gets two `@font-face` rules for the same family. → Mitigation: the docs migration removes the `customCss` entries in the same change, and the typography page tells a reader to pick one route.
- **An unlayered `:root` can outrank a consumer's own override.** → Mitigation: documented on the typography page, with the ordering rule stated rather than left to be discovered.
- **The published layout's markup grows.** A configured page now carries `<style>` and `<link rel="preload">` inside `<head>`, which is consumer-visible in page source and in CSP-hash setups. → Mitigation: it is the documented point of the change, it appears only when the consumer configured fonts, and the `library-layouts` scenarios assert the unconfigured page's head is unchanged.
- **Layouts other than `BlogArticle` still load nothing.** `BaseHtml` and `BaseHead` do not render `<Font>`, so a consumer on their own skeleton writes the snippet themselves. → Accepted: it keeps `BaseHead`'s documented "loads no font" promise, and the typography page shows the slot snippet for exactly that case.

## Migration Plan

One release, no data and no runtime. A consumer who configures fonts begins seeing preload and `@font-face` markup on article pages; a consumer who configures nothing sees no change at all. Rollback is a revert of one library file and the docs files; nothing persists outside the repository, and the docs build re-fetches or reuses its font cache. The docs site's own font source changes, which is the intended dogfooding, not a migration for consumers.

## Open Questions

None that would change the specs or the task order. Two are deliberately deferred: whether other layouts should follow `BlogArticle`, and whether the library should ship a `fonts` config helper — both are new public surface and belong in their own change.
