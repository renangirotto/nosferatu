# Proposal

## Why

`BlogArticle` today demands a `description` and cannot display a publication date. A single-sentence standfirst is optional in real articles, so authors either invent filler text or reach for a hand-rolled paragraph inside the slot; and every article that shows its date re-invents a `<time>` line and its styling. The layout's docs example is also unable to demonstrate the half of the palette that matters most — a standalone page follows the OS scheme, so no reader can flip it.

## What Changes

- `BlogArticle`'s `description` becomes **optional**. When it is passed, the layout renders it as the paragraph under the `h1` and as the page description metadata, exactly as today. When it is omitted, the layout renders no paragraph and no description metadata, instead of an empty `<p>` and an empty `<meta name="description">`.
- `BlogArticle` gains an optional **`date`** prop (`Date`). When passed, the layout renders a `<time>` element directly below the description — or directly below the `h1` when there is no description — carrying the machine-readable date in its `datetime` attribute and a human-readable label formatted from the layout's `lang`. Two new layout custom properties — `--nf-layout-blog-article-date-font-size` and `--nf-layout-blog-article-date-color` — carry its size and its muted grey color.
- `BaseHead`'s `description` becomes **optional** as a consequence: it renders the three description tags when it is given one and renders none of them when it is not, rather than emitting empty `content=""` attributes. This is the only way the layout can drop the description without degrading the document's head.
- The docs example page at `docs/src/pages/examples/blog-article.astro` gains a **dark/light switch**, so a reader can flip the standalone document between schemes and watch the `light-dark()` palette — and the new date line — resolve both ways. It also passes a `date`, and keeps demonstrating the `description` paragraph.
- The `BlogArticle` and `BaseHead` docs pages are updated: props tables, rendered markup, slots, and the list of layout properties. While there, the BlogArticle page's stale claim that the layout "sizes its headings and paragraphs from a fluid type scale" — left over from a type scale the layout no longer has — is corrected, in the page and in the documentation site's spec.

The change is **consumer-visible but backward compatible**: existing pages keep passing both props and rendering the same output, so no consumer has to change a call site. It is a minor release, not a major one.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `library-layouts`: `BlogArticle`'s props and rendered markup change — `description` becomes optional, `date` is added, the article's children become `h1`, an optional `p`, an optional `time` and the slot in that order, and the layout gains two date custom properties.
- `library-html`: `BaseHead`'s props and rendered metadata change — `description` becomes optional, and the description, Open Graph and Twitter description tags are omitted when it is absent.
- `documentation-site`: the BlogArticle page's props table, rendered markup, slot description and property list change; its standalone example page gains a dark/light switch; the BaseHead page's props table changes; and the layout-page requirement's claim about a fluid type scale is corrected.

## Non-goals

- No `dateFormat`, locale or `timeZone` prop: the label comes from the layout's existing `lang` and is always formatted in UTC, so a static build cannot shift a calendar date with the build machine's zone.
- No other article metadata: author, tags, reading time, updated-date and canonical override stay out of the layout.
- No automatic date from content-collection frontmatter — the layout takes an explicit prop, as it does today.
- No change to the article's width, fonts, cascade behavior or existing `--nf-layout-blog-article-*` properties, and no restoration of the removed type scale.
- No change to `BaseHtml`, to the fixed `og:type`, favicon or Twitter card values, or to how `BaseHead` loads the library's stylesheet.
- No change to the docs site's own theme storage: the example page's switch is scoped to that page and does not touch Starlight's stored preference.

## Impact

- `packages/ui/src/layouts/BlogArticle.astro` — optional `description`, new `date` prop and `<time>` markup, two new custom properties.
- `packages/ui/src/html/BaseHead.astro` — optional `description`, conditional description tags.
- `docs/src/pages/examples/blog-article.astro` — passes `date`, renders a dark/light switch.
- `docs/src/content/docs/layouts/blog-article.mdx` — props, rendered markup, slots, CSS properties, corrected styling claim, example-page description.
- `docs/src/content/docs/html/base-head.mdx` — optional `description` and the omitted tags.
- No dependency, export, layer or published-file-set change: nothing is added to or removed from `package.json`, and no stylesheet is added.
