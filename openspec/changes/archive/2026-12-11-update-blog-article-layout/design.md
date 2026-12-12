# Design

## Context

See `proposal.md` — Why. Two facts shape the approach and are worth stating up front:

- `BlogArticle` delegates its document and head to `BaseHtml` and `BaseHead` (`library-html`), and `BaseHead` today declares `description` required. The layout cannot simply stop passing a description: it would either fail `astro check` or emit `<meta name="description" content="">`, `og:description` and `twitter:description` with empty values.
- The standalone example page (`docs/src/pages/examples/blog-article.astro`) is its own document, outside Starlight. Starlight's `DarkModeSwitch` works by setting `data-theme` on `<html>`, which only Starlight's page shell and CSS understand, so it cannot be reused there. What the library's `light-dark()` palette actually reads is the used `color-scheme`, which `reset.css` sets to `light dark` on `:root`.

## Goals / Non-Goals

**Goals:**

- An article can render with a title and nothing else, with a head that is honest about having no description.
- The date line is deterministic across build machines and languages, and themeable through the layout's existing property convention.
- The example page demonstrates both color schemes without depending on Starlight.

**Non-Goals:**

- No new token, stylesheet, layer or export; no change to `index.css`, `tokens.css` or the published file set.
- No date formatting API beyond `dateStyle: 'long'` in the document's `lang`.
- No shared theme-switching utility in the docs site; the example page owns its switch.

## Decisions

### `BaseHead.description` becomes optional, rather than the layout inventing a value

The layout passes `description` through only when it is defined, and `BaseHead` renders the three description tags only when it receives one. The alternative — the layout passing `description ?? ""` — keeps `BaseHead` untouched but publishes an empty description meta, `og:description` and `twitter:description`, which crawlers and social previews treat as present-but-empty, and which contradicts the library's own "no empty output" posture (`imageSocialMedia` already omits its tags rather than emptying them). Widening the prop keeps a single head implementation and is backward compatible: a consumer that passes a description sees byte-identical output.

### `date` is a `Date`, formatted at build time in UTC

The prop is typed `Date`. The `datetime` attribute is `date.toISOString().slice(0, 10)` (`YYYY-MM-DD`) and the visible label is `new Intl.DateTimeFormat(lang, { dateStyle: "long", timeZone: "UTC" }).format(date)`.

- A `Date` was chosen over an ISO string because Astro content-collection frontmatter already yields `Date` values, so a `BlogArticle` page can pass its entry's date directly, and the layout — not every consumer — owns the presentation.
- `timeZone: "UTC"` is what makes the output stable: formatting in the build machine's zone would render a different calendar day on a laptop in São Paulo and a CI runner in UTC for the same instant. `toISOString()` is already UTC, so the attribute and the label always agree.
- `dateStyle: "long"` was chosen over hand-written format strings because it is the shortest way to get a correctly localized read: `December 9, 2026` in `en`, `9 de dezembro de 2026` in `pt-BR`. It relies on Node 22's full ICU, which the project already requires.
- Alternative rejected: a pre-formatted `date: string`, which would make the machine-readable `datetime` unreliable (the string may be `December 9, 2026`) and push i18n onto every consumer.

### The date is the one layout-rendered element with a library-authored class

It renders as `<time class="nf-layout-blog-article-date" datetime="…">`. The `h1` and description `p` stay unclassed, and every other layout rule is an element selector inside the root. A `time` element is different: slot content legitimately contains `<time>` for its own purposes, and an element selector would turn a consumer's inline date into a block-level grey line. Scoping the date's styling to a class keeps the layout from styling slot markup it does not own. The class follows the layout naming convention (`nf-layout-<name>-<part>`).

### The date's size and color are declared on the layout root

`--nf-layout-blog-article-date-font-size` (`0.875rem`) and `--nf-layout-blog-article-date-color` (`light-dark(var(--nf-grey-l-60), var(--nf-grey-d-40))`) are declared alongside the layout's existing font properties on `.nf-layout-blog-article`, and read from the date rule. Declaring them on the date element instead would put the value on the element every time, so an ancestor could neither theme it nor be overridden by a later consumer rule; declaring them on the root keeps the layout's documented theming path (`--nf-layout-blog-article-*` set on the root) working exactly as it does for the fonts.

The date inherits the page's general font rather than the article prose font: the layout's prose-font rule names `p`, `strong`, `span` and `a`, headings deliberately keep the general font, and a date is structural metadata like a heading, not prose. That choice also leaves the `library-layouts` prose-font requirement untouched.

### The example page switches schemes by setting `color-scheme`, not `data-theme`

The example page renders a `Button` carrying `data-theme-switch`, inside the layout's slot, plus a small inline script. On click the script reads the current scheme — `document.documentElement.style.colorScheme` when it has already been overridden, otherwise `matchMedia("(prefers-color-scheme: dark)")` — and sets the opposite as an inline `color-scheme` on `<html>`. Because `light-dark()` resolves against the used color scheme and `reset.css` already opts into both, the whole document flips: the layout, the date line, and any palette-colored component in the body.

Alternative rejected: reusing the docs site's `DarkModeSwitch`, which flips Starlight's `data-theme` and writes `starlight-theme` to `localStorage`. It has no effect on a page that does not load Starlight's CSS, and it would make the example page depend on Starlight's storage key. The switch is therefore page-local and does not touch Starlight's stored preference.

### The stale fluid-type-scale requirement is corrected in place

The `documentation-site` requirement for layout pages still asserts that the layout's styling section states it "sizes its headings and paragraphs from a fluid type scale", which the layout stopped doing when the type scale was removed — the page itself already carries a caution saying so. Since this change edits that requirement's props, markup and styling scenarios anyway, the stale sentence is replaced as part of the same delta rather than left to contradict `library-layouts`.

## Risks / Trade-offs

- **Locale output depends on ICU data** → `dateStyle: "long"` with `timeZone: "UTC"` is stable for a given Node/ICU build, and the specs assert one concrete English and one Portuguese label, so a regression is visible. A consumer needing an exact string can style or replace the line rather than fight the layout.
- **`Intl` runs at build time, not in the browser** → a static page keeps the language it was built in; changing `lang` re-renders the label only on the next build. Documented on the props table.
- **`BaseHead`'s description becoming optional weakens a guard** → a consumer can now ship a page with no description and no type error. Mitigated by documenting that the description is still strongly recommended and by the layout passing it whenever present; the alternative was an empty description tag, which is worse for SEO than an absent one.
- **A class on the date line is a new styling surface** → it is the only layout-rendered element a consumer can target without an element selector, and the docs page lists it in the rendered markup so it is discoverable; it is not a theming hook (the properties are), so renaming it later would be a documentation-visible change.
- **The example switch is client-side JavaScript in a docs page** → it is a docs-only page, not a library file, so it adds no runtime to any consumer; if JavaScript is unavailable the page still renders in the OS scheme.

## Invariants

- **Upheld:** every new value is a `--nf-*` property (`--nf-layout-blog-article-date-*`), colors come only from the grey palette through `light-dark()`, space comes from `--nf-spacing-*`, and nothing semantic such as `--nf-color-*` is introduced. No layer, export, token file or package manifest changes, and the layout keeps every selector rooted at `.nf-layout-blog-article` with no specificity increase.
- **Bent:** none. The one new element class is a layout part name, not an exemption from the "no class on `h1`/`p`" rule.

## Migration Plan

No migration is required: existing pages keep passing both props and render the same document. The change is additive for `BlogArticle` and `BaseHead` and ships as a minor release. The docs pages for both files are updated in the same change, so no consumer-facing documentation drifts.
