# Tasks

## 1. BaseHead: an optional description

- [x] 1.1 In `packages/ui/src/html/BaseHead.astro`, make `description` optional (`description?: string`) and render `<meta name="description">`, `og:description` and `twitter:description` only when it is defined — no empty `content` values. Verify: `pnpm --filter docs check` passes, and the existing `docs/src/content/docs/html/base-head.mdx` page (which still passes a description) renders all three tags in `pnpm dev`.
- [x] 1.2 Confirm every existing caller still compiles and renders unchanged: `grep -rn "BaseHead" --include=*.astro docs/src packages/ui/src` shows `BlogArticle` and the docs pages, and `pnpm build` output keeps the description tags on pages that pass one. Verify: the built `examples/blog-article` page in `docs/dist` still contains `meta name="description"`.

## 2. BlogArticle: optional description and the date line

- [x] 2.1 In `packages/ui/src/layouts/BlogArticle.astro`, make `description` optional and render the description `<p>` only when it is supplied, forwarding it to `BaseHead` unchanged. Verify: a page rendered without `description` (temporarily remove it from `docs/src/pages/examples/blog-article.astro`) builds and shows no empty `<p>` and no description meta.
- [x] 2.2 Add the optional `date?: Date` prop and render `<time class="nf-layout-blog-article-date" datetime={…}>` between the description and the slot, with `datetime` as `YYYY-MM-DD` and the label formatted with `Intl.DateTimeFormat(lang, { dateStyle: "long", timeZone: "UTC" })`. Verify: `date={new Date("2026-12-09T00:00:00Z")}` renders `datetime="2026-12-09"` and the text `December 9, 2026`, and `lang="pt-BR"` renders the Portuguese long date.
- [x] 2.3 Declare `--nf-layout-blog-article-date-font-size: 0.875rem` and `--nf-layout-blog-article-date-color: light-dark(var(--nf-grey-l-60), var(--nf-grey-d-40))` on `.nf-layout-blog-article` beside the existing layout properties, and consume them in the date rule with `display: block` and space below it taken from `--nf-spacing-*`. Verify: setting both properties in an unlayered rule on `.nf-layout-blog-article` changes one article's date only, and no literal color or `--nf-color-*` appears.
- [x] 2.4 Grep the two edited library files for the project's invariants — `oklch(`, `rgb(`, `#`, `:global`, `!important`, `--nf-color-`, a BEM `__`/`--` class, an alias `@/` import, and camelCase properties — and confirm tab indentation and that every `--nf-*` declaration sits at the top of its rule. Verify: no match, reviewed by eye.

## 3. Docs pages for the changed surfaces

- [x] 3.1 Update `docs/src/content/docs/layouts/blog-article.mdx`: props table (`description` optional, new `date` as optional `Date`, what each prop becomes), rendered markup with the conditional `p` and the `time`, the slot description, the example-page description including its dark/light switch, the corrected styling section (no fluid type scale; date size/color/spacing), and the property table listing `--nf-layout-blog-article-date-font-size` and `--nf-layout-blog-article-date-color` with a runnable override. Verify: the page renders in `pnpm dev`, every listed property matches the layout source, and no stale type-scale claim remains.
- [x] 3.2 Update `docs/src/content/docs/html/base-head.mdx`: `description` optional in the props table, the three description tags documented as conditional, and the rendered-markup note adjusted. Verify: the page renders and matches the component's behaviour.

## 4. The example page's dark/light switch

- [x] 4.1 In `docs/src/pages/examples/blog-article.astro`, pass a fixed `date` and add a `Button` carrying `data-theme-switch` as the first slot element, plus an inline script that toggles an inline `color-scheme` on `document.documentElement` — reading the current scheme from that inline value or from `matchMedia("(prefers-color-scheme: dark)")` when unset. Verify: `pnpm dev`, open `/examples/blog-article/`, and the document flips between light and dark on each activation, date line and background included.
- [x] 4.2 Confirm the switch does not touch Starlight's theme storage or require Starlight's CSS: the page imports only the library and docs-local code, and no `starlight-theme` write appears in the page's script. Verify: `grep -n "starlight" docs/src/pages/examples/blog-article.astro` returns nothing, and a page loaded with the OS in dark mode starts dark and flips correctly.

## 5. Integration verification

- [x] 5.1 Run `pnpm build` from the repository root and confirm it passes; confirm the built `examples/blog-article` page contains the `time.nf-layout-blog-article-date` element, its `datetime` attribute and the toggle button.
- [x] 5.2 Run `pnpm --filter docs check` and confirm `astro check` reports no error — in particular no missing-required-prop error for `BlogArticle` or `BaseHead` after `description` became optional.
- [x] 5.3 Run `pnpm pack:check` and confirm the packed file list is unchanged (no new or removed files, no `package.json` edit), since this change adds no published file.
- [x] 5.4 Run `pnpm lint` and `pnpm format:check`; confirm both pass, or apply `pnpm format` and re-run. Then flip the example page's switch and the OS scheme independently and confirm in devtools that the date line's color resolves to `--nf-grey-l-60` in light and `--nf-grey-d-40` in dark.
