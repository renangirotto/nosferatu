# library-layouts Specification

## Purpose

Defines the page layouts the library publishes: Astro files that render a consuming project's whole document rather than a fragment of one, and the markup and props each of them guarantees.

## Requirements

### Requirement: Layouts are a published surface of the library

The library SHALL publish page layouts as `.astro` source alongside its components and stylesheets, importable by a consuming Astro project at `astro-nosferatu/layouts/<Name>.astro`. A layout SHALL render a complete HTML document, so a consumer can use it as the only element of a page file. Layouts SHALL ship as source with no build step and SHALL add no runtime dependency.

#### Scenario: A consumer imports a layout

- **WHEN** a consuming Astro project imports `astro-nosferatu/layouts/BlogArticle.astro` and uses it as the root element of a page
- **THEN** the import resolves and the page builds without the consumer supplying its own doctype, `<html>`, `<head>` or `<body>`

#### Scenario: Layouts reach the consumer as source

- **WHEN** a maintainer runs a dry-run pack of the library from a clean checkout
- **THEN** the tarball lists the layouts' `.astro` files unmodified, with no build command having been run

### Requirement: Layouts build their document from the html surface

A layout SHALL obtain its document skeleton and its head metadata from the library's published document-structure files rather than authoring doctype, `<html>`, `<head>`, `<body>` or metadata tags itself, so that every layout exposes the same document contract and a fix to that contract reaches all of them at once.

#### Scenario: A layout's document matches the html surface

- **WHEN** a reader compares the document a layout produces with the document `BaseHtml` and `BaseHead` produce for the same title, description, language and social image
- **THEN** the skeleton and the head metadata are identical, and the layout's own markup appears only inside `<body>`

#### Scenario: A head fix reaches layouts

- **WHEN** a metadata tag is added to or corrected in `BaseHead`
- **THEN** every layout's rendered head carries the change with no edit to the layout itself

### Requirement: BlogArticle renders a titled, described article document

The library SHALL publish a `BlogArticle` layout that takes a required `title` string, an optional `description` string, an optional `date` prop holding a `Date`, an optional `lang` string defaulting to `en`, and an optional `imageSocialMedia` string, and renders a complete HTML document. Within the document body it SHALL render a `main` element carrying the class `nf-layout-blog-article`, containing a `Container` (a `div` carrying the class `nf-container`), containing an `article` element carrying the class `nf-layout-blog-article-content`, which contains — in order — an `h1` holding the `title`, then, when `description` is supplied, a `p` holding the `description`, then, when `date` is supplied, a `time` element carrying the class `nf-layout-blog-article-date`, and then the layout's default slot. When `description` is omitted the layout SHALL render no paragraph at all, rather than an empty one. The `h1` and the `p` SHALL carry no class authored by the library; the scoping class or attribute Astro generates for a component that declares a `<style>` block is outside the library's control and SHALL NOT count as one. The `lang` value SHALL become the `lang` attribute of the `<html>` element. The document head SHALL be the full metadata set the library's `BaseHead` renders, with `title` as the document title, `description`, when supplied, as the page's description metadata, and `imageSocialMedia`, when supplied, as the social-media image. The layout SHALL render no other content around them.

#### Scenario: The article structure is rendered

- **WHEN** a reader opens a page built from `BlogArticle` with a title, a description and slot content, and inspects the document
- **THEN** the body contains `main.nf-layout-blog-article` > `div.nf-container` > `article.nf-layout-blog-article-content`, whose children in document order are an `h1` with the title text, a `p` with the description text, and the content passed into the layout
- **AND** neither the `h1` nor the `p` carries a library-authored class — the only class or attribute on them is the style scope Astro generates

#### Scenario: The article renders without a description

- **WHEN** a reader opens a page built from `BlogArticle` that passes a title and slot content but no `description`
- **THEN** the `article` contains the `h1` holding the title and the slot content, with no `p` element between them and no empty paragraph rendered

#### Scenario: The title and description reach the document head

- **WHEN** a reader opens a page built from `BlogArticle` and looks at the browser tab and the page source
- **THEN** the tab shows the `title` value, and the head contains the `description` value as the page's description metadata

#### Scenario: An absent description is absent from the head

- **WHEN** a page built from `BlogArticle` passes no `description`
- **THEN** the head carries no `meta[name="description"]`, no `og:description` and no `twitter:description`, rather than any of them with an empty `content` value

#### Scenario: The head carries the full metadata set

- **WHEN** a reader views the source of a page built from `BlogArticle`
- **THEN** the head contains every tag `BaseHead` renders — charset, color-scheme, generator, viewport, favicon, canonical, title and description, and the Open Graph and Twitter tags — and nothing the layout authored itself

#### Scenario: Language defaults to en and is overridable

- **WHEN** a page is built from `BlogArticle` without `lang`
- **THEN** its `<html>` element carries `lang="en"`
- **AND WHEN** the same page passes `lang="pt-BR"`
- **THEN** its `<html>` element carries `lang="pt-BR"`

#### Scenario: The social image is optional

- **WHEN** a page is built from `BlogArticle` with `imageSocialMedia` set to a path
- **THEN** the head carries `og:image` and `twitter:image` holding that path as an absolute URL
- **AND WHEN** the prop is omitted
- **THEN** neither tag is rendered

#### Scenario: Both props are required

- **WHEN** a consuming project renders `BlogArticle` without `title` and runs `astro check`
- **THEN** the check reports the missing required prop rather than rendering an empty heading
- **AND WHEN** a project renders it with a `title` and no `description`
- **THEN** the check reports no missing prop, because only `title` is required any more

#### Scenario: The optional props are optional

- **WHEN** a consuming project renders `BlogArticle` with only `title`, and another page with `title` and `description`, and runs `astro check`
- **THEN** the check reports no missing prop for either page, because `description` is optional

#### Scenario: Slot content is the article body

- **WHEN** a consuming project passes paragraphs and library components as children of `BlogArticle`
- **THEN** they render inside the `article`, after the description paragraph and the date line, in the order they were written

### Requirement: Layouts may ship scoped styles

A layout MAY declare visual styles, under the same constraints a component obeys: the styles SHALL live in the layout's own scoped `<style>` block, and every design value SHALL be reachable through a `--nf-*` custom property. A layout's selectors SHALL be rooted at the layout's own hook class, so that they reach the layout's own markup and the content placed inside it — a layout renders the document a page's content lives in, and the article it is given is as much its subtree as the heading it renders itself — and SHALL NOT match anything outside that root. A layout's custom properties SHALL be named `--nf-layout-<layout name>-<role>`, spelling the layout's full name, so that they cannot collide with a consumer's properties or with a library token. A layout SHALL NOT raise specificity to defend its own declarations: a consumer's unlayered rule targeting the layout's hook or the elements inside it SHALL win.

#### Scenario: Styles stay inside the layout

- **WHEN** a page built from a layout renders its own `main`, `article`, `h1` and `p` elements outside the layout's hook, for example in a second `main` the page adds after the layout's content
- **THEN** only the elements inside the layout's root carry its styling

#### Scenario: Content inside the layout is styled

- **WHEN** a consumer passes headings, paragraphs and code into a layout's default slot
- **THEN** they are styled by the layout's rules exactly as the elements the layout renders itself, because the slot content sits inside the layout's root

#### Scenario: A consumer's unlayered rule wins

- **WHEN** a consumer writes an unlayered rule setting `font-family` on `.nf-layout-blog-article p` in its own stylesheet
- **THEN** the consumer's value applies, with no specificity contest from the layout

#### Scenario: Properties spell the layout out

- **WHEN** the custom properties a layout defines are inspected
- **THEN** every one of them is named `--nf-layout-<layout name>-<role>`, and none uses a generic name such as `--nf-h1`, `--nf-fs-base` or `--nf-max-width`

### Requirement: BlogArticle centres the article at a capped measure

`BlogArticle` SHALL wrap its `article` element in the library's `Container` component, so the article is centred horizontally within `main`, fills the available inline size, and is capped by the container. The layout SHALL set `--nf-container-max-inline-size` to `var(--nf-container-small-size)` on its `nf-layout-blog-article` root, so the article caps at `856px` by default rather than at the container's own `1088px` default. The layout SHALL NOT declare a width property of its own: a consumer re-tunes one article's width by setting `--nf-container-max-inline-size`, and every article's width by setting `--nf-container-small-size`. Apart from this measure, the font family and weight it sets on its prose and code, and the date line — its size, its color and the space below it — the layout SHALL style no other property: no other font size, spacing, padding or color.

#### Scenario: The article is capped and centred on a wide viewport

- **WHEN** a reader opens a `BlogArticle` page in a `1440px`-wide window and inspects the `article`
- **THEN** its rendered width is `856px` and the space either side of it inside `main` is equal

#### Scenario: The article fills a narrow viewport

- **WHEN** the same page is viewed in a `600px`-wide window
- **THEN** the `article` is as wide as `main`, with no horizontal scroll caused by the layout

#### Scenario: One article re-tuned

- **WHEN** a consumer sets `--nf-container-max-inline-size: 640px` in an unlayered rule on the article's `.nf-container`
- **THEN** that article's width caps at `640px`, and `--nf-container-small-size` is unchanged for everything else

#### Scenario: The shared container size moves the article

- **WHEN** a consumer sets `--nf-container-small-size: 720px` on `:root` in unlayered CSS
- **THEN** the article's width caps at `720px`

#### Scenario: The old layout property has no effect

- **WHEN** a consumer sets `--nf-layout-blog-article-max-inline-size: 640px` on `.nf-layout-blog-article`
- **THEN** the article's width is unchanged, because the layout no longer reads that property

#### Scenario: Text size comes from the global scale

- **WHEN** a `BlogArticle` page renders an `h1` inside the article and another `h1` outside `main.nf-layout-blog-article`, at any viewport width
- **THEN** both have the same computed font size, because the layout sets no font size and both take it from the library's typography stylesheet

#### Scenario: The layout styles nothing beyond its measure, fonts and date

- **WHEN** a page built from `BlogArticle` is inspected outside the article's prose, code and date line
- **THEN** no element in the article gains a padding, a margin or a color from the layout, and the date line's own size, color and bottom space are the only other properties the layout sets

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
### Requirement: BlogArticle renders an optional publication date

`BlogArticle` SHALL accept an optional `date` prop holding a `Date`. When supplied, the layout SHALL render a `time` element with the class `nf-layout-blog-article-date` after the description paragraph, or after the `h1` when there is no description. Its `datetime` attribute SHALL hold the calendar date as `YYYY-MM-DD`, and its text SHALL be that date as a long date in the layout's `lang`, resolved in UTC. Without the prop, no `time` element SHALL be rendered.

#### Scenario: The date follows the description

- **WHEN** a reader opens a page built from `BlogArticle` with a description and a date
- **THEN** the `article`'s children in order are the `h1`, the description `p`, a `time.nf-layout-blog-article-date` and the slot content

#### Scenario: The date follows the heading when there is no description

- **WHEN** a page is built from `BlogArticle` with a date but no description
- **THEN** the `time` element sits directly after the `h1`, with no empty paragraph between them

#### Scenario: The date is machine-readable and readable

- **WHEN** a page passes `date={new Date("2026-12-09T00:00:00Z")}` and no `lang`
- **THEN** the rendered element is `<time datetime="2026-12-09">December 9, 2026</time>`

#### Scenario: The label follows the document language

- **WHEN** the same page passes `lang="pt-BR"`
- **THEN** the `time` still carries `datetime="2026-12-09"` and its text is the long form of that date in Portuguese

#### Scenario: The calendar day does not drift with the build machine

- **WHEN** the docs site is built on machines in different time zones with the same `Date` value
- **THEN** the `datetime` attribute and the visible label name the same calendar day in every build

#### Scenario: No date renders no element

- **WHEN** a page is built from `BlogArticle` without the `date` prop
- **THEN** the rendered article contains no `time` element and no empty date line

#### Scenario: The date value is not passed through as an attribute

- **WHEN** a page passes `date` to `BlogArticle` and the rendered document is inspected
- **THEN** the `time` element carries a `datetime` attribute and no `date` attribute, because `date` is a component prop and not a forwarded native attribute

### Requirement: BlogArticle styles the date line through layout properties

The date line SHALL render as its own block line beneath the description, at `--nf-layout-blog-article-date-font-size` and in `--nf-layout-blog-article-date-color`, with the space below it taken from the spacing scale. Both properties SHALL be declared on the layout's `nf-layout-blog-article` root, defaulting to `0.875rem` and to a muted grey pair (`--nf-grey-l-60` light, `--nf-grey-d-40` dark). The date SHALL inherit the page's general font, like a heading, not the prose font.

#### Scenario: The date is quieter than the prose

- **WHEN** a reader looks at a page built from `BlogArticle` with a description and a date
- **THEN** the date renders smaller than the description paragraph and in a lighter grey, in both the light and the dark color scheme

#### Scenario: Re-tuning the date line

- **WHEN** a consumer sets `--nf-layout-blog-article-date-font-size: 1rem` and `--nf-layout-blog-article-date-color` in an unlayered rule on `.nf-layout-blog-article`
- **THEN** that article's date renders at the consumer's size and color, and no other article changes

#### Scenario: The date keeps the general font

- **WHEN** a consumer installs the three Fontsource packages and inspects the date line of a `BlogArticle`
- **THEN** it renders in the page's general font, the same as the `h1` above it, while the paragraphs render in the article font

#### Scenario: Colors come from the palette

- **WHEN** the layout's styles are searched for a literal color or a `--nf-color-*` token
- **THEN** the date line's color comes only from the grey palette through `light-dark()`, with an overridable layout property in front of it
