# Spec Delta

## MODIFIED Requirements

### Requirement: BlogArticle sets prose in the article font and code in the code font

`BlogArticle` SHALL set the text it presents in the library's article font and the code it presents in the library's code font, reading both from the base font properties rather than naming a family itself. Plain text — `p`, `strong`, `span` and `a` — SHALL take `--nf-layout-blog-article-font-family`, which SHALL default to `var(--nf-font-family-blog-post)`, and `code` and `pre` SHALL take `--nf-layout-blog-article-font-family-code`, which SHALL default to `var(--nf-font-family-code-blog-post)`. Paragraphs SHALL take the weight `--nf-layout-blog-article-font-weight`, defaulting to `var(--nf-font-weight)` and therefore to `400`; `strong` SHALL NOT be given a weight by the layout, so emphasised text stays bolder than the prose around it.

Headings SHALL NOT be given a family by the layout: they inherit the page's general font, so an article reads as the library's general font for its structure and the article font for its prose. The layout's rules SHALL apply to the whole article subtree — the elements the layout renders itself and the markup passed into its default slot alike — because the body of an article is slot content, and SHALL NOT apply to anything outside the layout's `nf-layout-blog-article` root. The layout SHALL NOT load a font itself, and SHALL render unchanged apart from the family when no font is available, because each property resolves to a stack ending in a system font.

`BlogArticle` SHALL also request the fonts for a consumer through the Astro Fonts API, so that a page built from it needs no font import of its own. For each of the three font families the library names, the layout SHALL render Astro's `<Font>` component in the document head, addressed by the family's library property name — `--nf-font-family`, `--nf-font-family-blog-post` and `--nf-font-family-code-blog-post` — when the consumer's Astro configuration declares a family against that name, and SHALL render nothing for a name the consumer did not configure. The general and article families SHALL be requested with a preload hint; the code family SHALL be requested without one. Because Astro's `<Font>` raises an error for a family that was never configured, the layout SHALL decide what to render from the consumer's configuration rather than rendering all three unconditionally.

#### Scenario: Prose, code and headings each get their font

- **WHEN** a reader opens a page built from `BlogArticle`, in a project whose Astro configuration declares the three families, and inspects a paragraph, a link inside it, a `code` element and an `h2`
- **THEN** the paragraph, the link and any `strong` or `span` render in Plus Jakarta Sans, the `code` element renders in Geist Mono, and the `h2` renders in Outfit

#### Scenario: Slot content gets the fonts too

- **WHEN** the paragraphs, links and code of an article are passed into the layout's default slot rather than rendered by the layout
- **THEN** they are set in the same fonts as the description paragraph the layout renders itself

#### Scenario: Emphasis survives the default weight

- **WHEN** a paragraph in an article contains a `<strong>`
- **THEN** the paragraph renders at weight `400` and the `strong` renders heavier than the text around it

#### Scenario: Fonts stay inside the article

- **WHEN** a page built from `BlogArticle` renders its own `p`, `a` or `code` outside `main.nf-layout-blog-article`
- **THEN** those elements are untouched by the layout's font rules

#### Scenario: Re-tuning the article's fonts

- **WHEN** a consumer sets `--nf-layout-blog-article-font-family` and `--nf-layout-blog-article-font-family-code` in an unlayered rule on `.nf-layout-blog-article`
- **THEN** that article's prose and code use the consumer's families, while the page's general font and every other article are unchanged

#### Scenario: Moving the whole page's article font

- **WHEN** a consumer sets `--nf-font-family-blog-post` on `:root` in unlayered CSS
- **THEN** every `BlogArticle` prose element follows it, because the layout's own property defaults to it

#### Scenario: The consumer configures the fonts and writes no import

- **WHEN** a consuming project's Astro configuration declares `Outfit Variable`, `Plus Jakarta Sans Variable` and `Geist Mono Variable` with `cssVariable` set to `--nf-font-family`, `--nf-font-family-blog-post` and `--nf-font-family-code-blog-post` respectively, and a page is built from `BlogArticle` without importing any font package in the page or the project's styles
- **THEN** the built page's head contains `@font-face` rules and preload links for the fonts, and the prose renders in Plus Jakarta Sans rather than in a system font

#### Scenario: Only one family is configured

- **WHEN** a project declares only the family addressed by `--nf-font-family-blog-post` and builds a page from `BlogArticle`
- **THEN** the article prose renders in that family, the page's general text and the article's code keep the system fonts their stacks end with, and the build raises no error for the two families that were not configured

#### Scenario: No font installed

- **WHEN** a page built from `BlogArticle` is opened in a project that declares no font family to Astro's font configuration and installs none of the font packages
- **THEN** prose renders in the system sans font, code in the system monospace font, the page's head contains no `@font-face` rule and no preload link for a font, and the page requests no font file

#### Scenario: A family declared under another property is not picked up

- **WHEN** a consumer declares a family with a `cssVariable` of their own, such as `--font-site`, and builds a page from `BlogArticle`
- **THEN** the layout renders no font for it — the consumer's own `<Font>` render remains the only thing that loads it — and the page keeps the fallbacks for the three library names
