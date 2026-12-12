# Spec Delta

## MODIFIED Requirements

### Requirement: Layout pages document markup, props, slots and styling

The documentation site SHALL document each layout the library publishes on its own page, reachable from the sidebar under a layouts group. Because a layout renders a whole document and therefore cannot be embedded inside a documentation page, the page SHALL instead show the layout's import line, a copyable usage example, the exact markup the layout produces, a props table giving each prop's type, whether it is required and its default, and a description of each slot. Where the layout renders an element only when an optional prop is supplied, the page SHALL show the markup both with that prop and without it, rather than presenting the conditional element as always present. The page SHALL link to a standalone example page on the docs site that is built with the layout, so a reader can see it rendered for real, and that example page SHALL offer a dark/light switch, so a reader can compare both color schemes without changing the operating system's preference. Where a layout delegates its document skeleton or its head metadata to a published html file, the page SHALL say so and link to that file's page instead of repeating its metadata list. The page SHALL state accurately what the layout styles and what it leaves to the consumer, and where the layout ships styles it SHALL list every custom property a consumer can override, with that property's default, together with runnable code for overriding them and for overriding the layout from unlayered CSS. Where a layout styles the content passed into a slot, the page SHALL say so, rather than describing the styling as limited to the markup the layout renders itself.

#### Scenario: BlogArticle page

- **WHEN** a reader opens the BlogArticle page of the docs site
- **THEN** they see the import line `import BlogArticle from 'astro-nosferatu/layouts/BlogArticle.astro'`, an example page using it, and the rendered markup showing `main.nf-layout-blog-article` > `article` > `h1` + the optional description `p` + the optional `time.nf-layout-blog-article-date` + slot content

#### Scenario: Conditional markup is shown both ways

- **WHEN** a reader looks at the BlogArticle page's rendered-markup section
- **THEN** it shows the article produced with a description and a date, and states what the layout renders when either is omitted — no paragraph and no `time` element, respectively — instead of claiming both are always rendered

#### Scenario: Props are documented

- **WHEN** a reader looks at the BlogArticle page's props table
- **THEN** it lists `title` as a required `string`, `description` as an optional `string`, `date` as an optional `Date`, `lang` as an optional `string` defaulting to `en`, and `imageSocialMedia` as an optional `string`
- **AND** it states that `title` becomes the document title and the `h1`, `description` becomes the page description metadata and the paragraph under the heading, `date` becomes the `time` line under that paragraph with a machine-readable `datetime`, `lang` becomes the `<html>` element's language and the language the date is written in, and `imageSocialMedia` becomes the Open Graph and Twitter image

#### Scenario: The composition is documented

- **WHEN** a reader looks at the BlogArticle page
- **THEN** it states that the layout's document and head come from `BaseHtml` and `BaseHead` and links to those pages for the metadata the head contains

#### Scenario: A real rendered example exists

- **WHEN** a reader follows the example link on the BlogArticle page
- **THEN** a standalone page of the docs site, built with the layout, opens and shows the heading, the description paragraph, the date line and the article body outside the Starlight documentation chrome
- **AND** that page's prose renders in Plus Jakarta Sans, its code in Geist Mono and its headings in Outfit, because the docs site installs the font packages

#### Scenario: The example page can be flipped between schemes

- **WHEN** a reader opens the standalone BlogArticle example page and activates its dark/light switch
- **THEN** the document renders in the other color scheme — its background, text, date line and any palette-colored component change together — and activating the switch again returns it to the first one

#### Scenario: The styling section describes what the layout really does

- **WHEN** a reader looks at the BlogArticle page's styling section
- **THEN** it states that the layout caps the article's measure through its `Container`, sets its prose in the article font and its code in the code font, and styles nothing else apart from the date line's size, color and spacing
- **AND** it does not claim that the layout sizes headings and paragraphs from a fluid type scale, ships no styles, or sets no font

#### Scenario: The article's fonts are documented

- **WHEN** a reader looks for which elements the article font reaches
- **THEN** the page states that `p`, `strong`, `span` and `a` take the article font at weight `400`, that `code` and `pre` take the code font, that headings and the date line keep the page's general font, and that all of it applies to slot content as well as to the heading and description the layout renders

#### Scenario: The theming properties are listed

- **WHEN** a reader looks for how to re-tune the BlogArticle measure, its fonts or its date line
- **THEN** the page lists every property a consumer can override with its default — `--nf-container-max-inline-size`, the two font-family properties, the font-weight property, and `--nf-layout-blog-article-date-font-size` and `--nf-layout-blog-article-date-color` — and shows a runnable override example, so a reader never has to read the layout's source to discover them

#### Scenario: The layout is reachable in the sidebar

- **WHEN** a reader browses the docs site's sidebar
- **THEN** a Layouts group lists the BlogArticle page, and following it opens that page

### Requirement: Html files are documented

The documentation site SHALL document each document-structure file the library publishes on its own page, reachable from the sidebar under an HTML group. Because such a file renders document structure or head metadata and therefore cannot be embedded inside a documentation page, the page SHALL instead show the file's import line, a copyable usage example, the markup it produces, a props table giving each prop's type, whether it is required and its default, and a description of each slot it renders. The `BaseHead` page SHALL additionally state which stylesheet it imports on the consumer's behalf, and that the favicon path, the Open Graph type and the Twitter card type are fixed and are extended through `BaseHtml`'s `head` slot.

#### Scenario: BaseHtml page

- **WHEN** a reader opens the BaseHtml page of the docs site
- **THEN** they see the import line `import BaseHtml from 'astro-nosferatu/html/BaseHtml.astro'`, the document skeleton it produces, and a usage example placing a head fragment in the `head` slot and page content in the default slot

#### Scenario: BaseHtml props and slots are documented

- **WHEN** a reader looks at the BaseHtml page's tables
- **THEN** they list `lang` as an optional `string` defaulting to `en`, and describe both the named `head` slot, rendered inside `<head>`, and the default slot, rendered inside `<body>`, each as optional

#### Scenario: BaseHead page

- **WHEN** a reader opens the BaseHead page of the docs site
- **THEN** they see the import line `import BaseHead from 'astro-nosferatu/html/BaseHead.astro'`, the full list of metadata tags it renders, and a props table listing `title` as a required string, `description` as an optional string and `imageSocialMedia` as an optional string
- **AND** the page states that the two image tags are rendered only when `imageSocialMedia` is supplied, that the description meta, `og:description` and `twitter:description` are rendered only when `description` is supplied, and that the component loads no font

#### Scenario: The HTML group is reachable in the sidebar

- **WHEN** a reader browses the docs site's sidebar
- **THEN** an HTML group lists the BaseHtml and BaseHead pages, and following either opens that page
