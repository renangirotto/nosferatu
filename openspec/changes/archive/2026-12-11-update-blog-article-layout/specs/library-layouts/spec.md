# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
