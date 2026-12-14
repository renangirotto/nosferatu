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
- **AND** that page's prose renders in Jost, its code in Geist Mono and its headings in Outfit, because the docs site declares the three families to Astro's font configuration and the layout requests them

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

### Requirement: Stylesheets are documented

The documentation site's styles page SHALL list every stylesheet the library exports, including `spacings.css`, `borders.css`, `shadows.css` and `typography.css`, with its import path and what it defines, and SHALL hand the type scale, the three font families and the ways to obtain them to the typography page rather than owning them. It SHALL present `tokens.css` as the aggregate it is — the one import that brings in the palette, the shadows, the spacing scale and the border radii, and declares nothing itself — and SHALL state that the typographic properties are not part of it and come with `typography.css`. Where a stylesheet applies rules to a consumer's own elements rather than only defining custom properties, the page SHALL say so plainly, name the cascade layer it occupies, and show how to load the rest of the library without it. The page SHALL NOT claim the library leaves all text to the consumer, and SHALL NOT claim the library sets no font family or weight.

The page SHALL document every token the library publishes with the value it ships, grouped by the stylesheet that defines it, other than the typographic tokens, which the typography page owns, and SHALL NOT list a token the library no longer publishes. For the spacing and border-radius scales it SHALL give each step's name and `px` value in scale order, state that the values are absolute `px` and therefore do not follow the reader's root font size, and state what each scale is for — spacing for `margin`, `padding` and `gap`, the radius scale for corners.

The page SHALL document the removal of the previous `--nf-space-*`, `--nf-radius-*` and `--nf-font-*` ladder tokens as a migration note, in the same form as the note about the old flat palette path: it SHALL give the replacement for each removed token, or state plainly that there is none, and SHALL say that a consumer who wrote CSS against the former `nosferatu.colors` or `nosferatu.shadows` layer targets `nosferatu.tokens` instead.

Because the documentation site is itself a consumer whose own cascade layers outrank the library's, a stylesheet whose effect the site's own CSS overrides SHALL be demonstrated on a standalone example page that loads the library's styles without the site's, rather than inline in the documentation page. The styles page SHALL link to that page, and SHALL state that the site's own layers are why the effect is not visible in the surrounding documentation.

#### Scenario: Shadows are listed

- **WHEN** a reader opens the styles page
- **THEN** they see `astro-nosferatu/styles/shadows.css`, the `--nf-shadow-<hue>-<d|l>-<step>` naming pattern, and an example of applying one

#### Scenario: The spacing scale is listed

- **WHEN** a reader opens the styles page
- **THEN** they see `astro-nosferatu/styles/spacings.css` in the stylesheet table and all ten steps with their values — `--nf-spacing-none` `0px`, `--nf-spacing-base-low-4` `2px`, `-low-3` `4px`, `-low-2` `8px`, `-low-1` `12px`, `--nf-spacing-base` `16px`, `-up-1` `20px`, `-up-2` `24px`, `-up-3` `28px`, `-up-4` `32px` — described as the tokens to use for margin, padding and gap

#### Scenario: The border radii are listed

- **WHEN** a reader opens the styles page
- **THEN** they see `astro-nosferatu/styles/borders.css` in the stylesheet table with `--nf-border-radius-base-low-1` `4px`, `--nf-border-radius-base` `8px` and `--nf-border-radius-base-up-1` `12px`, and a statement that the library publishes no token for the border's width, style or color

#### Scenario: The token table matches what the library ships

- **WHEN** a reader compares the styles page's token table against the library's stylesheets
- **THEN** no `--nf-space-*`, `--nf-radius-*`, `--nf-font-size-*`, `--nf-font-weight-normal|-medium|-bold`, `--nf-line-height-*`, `--nf-font-body`, `--nf-font-heading` or `--nf-font-mono` appears anywhere on the page except in the migration note

#### Scenario: The removals are documented as a migration

- **WHEN** a reader upgrading from the previous release opens the styles page
- **THEN** a migration note maps `--nf-space-1`, `-2`, `-3`, `-4`, `-6` and `-8` to `--nf-spacing-base-low-3`, `-low-2`, `-low-1`, `--nf-spacing-base`, `--nf-spacing-base-up-2` and `--nf-spacing-base-up-4`, maps `--nf-radius-sm` and `--nf-radius-md` to `--nf-border-radius-base-low-1` and `--nf-border-radius-base`, states that `--nf-radius-full` has no replacement, points the three font tokens at `--nf-font-family` and `--nf-font-family-code-blog-post`, gives the literal values the size, weight and line-height tokens held, and tells a reader who layered into `nosferatu.colors` or `nosferatu.shadows` to use `nosferatu.tokens`

#### Scenario: The layer diagram shows three layers

- **WHEN** a reader looks at the cascade-layers section
- **THEN** the `@layer` line and the precedence diagram both read `nosferatu.tokens`, `nosferatu.reset`, `nosferatu.typography`, followed by the reader's own unlayered CSS, and the page explains that the palette and the shadows sit inside `nosferatu.tokens` because `tokens.css` imports them

#### Scenario: Typography is listed

- **WHEN** a reader opens the styles page
- **THEN** they see `astro-nosferatu/styles/typography.css` in the stylesheet table, the layer diagram shows `nosferatu.typography` as the last library layer, and the entry links to the typography page for what that stylesheet declares

#### Scenario: The page says which elements are styled

- **WHEN** a reader looks at the styles page's typography entry
- **THEN** it states that importing `index.css` sizes `h1`, `h2`, `h3` and `p` on their own page and sets the font family and weight of `body`, that `a` and `h4`–`h6` are left alone, and that the properties behind those rules are documented on the typography page
- **AND** no sentence anywhere on the page still says the library styles no headings or paragraphs, or that it sets no font family

#### Scenario: The three fonts are documented with their jobs

- **WHEN** a reader follows the typography entry's link
- **THEN** the typography page lists `--nf-font-family` (Outfit, the page's general text), `--nf-font-family-blog-post` (Jost, `BlogArticle` prose), `--nf-font-family-code-blog-post` (Geist Mono, `BlogArticle` code) and `--nf-font-weight` (`400`), each with the full stack it ships and the text it reaches

#### Scenario: Opting in is shown as runnable code

- **WHEN** a reader wants the actual fonts
- **THEN** the typography page shows both ways to get them — the `astro.config.mjs` font configuration and the package manager line installing `@fontsource-variable/outfit`, `@fontsource-variable/jost` and `@fontsource-variable/geist-mono` with their import lines — and states that the library ships no font file, loads nothing on the reader's behalf, and falls back to the system stacks when nothing is configured

#### Scenario: Substituting a font is documented

- **WHEN** a reader wants a different font
- **THEN** the typography page shows setting `--nf-font-family` on `:root` in unlayered CSS, explains that `body`, everything inheriting from it and the library's components all follow it, and warns that a family configured to that same property name is written unlayered by the build and therefore overrides the library's default

#### Scenario: Every typography property is documented with its default

- **WHEN** a reader looks for the knobs on the type scale
- **THEN** the typography page lists `--nf-typography-viewport-min`, `--nf-typography-viewport-max`, `--nf-typography-viewport-progress`, and for each of `h1`, `h2`, `h3` and `p` its `-min`, `-max` and resolved property, each with the value the library ships

#### Scenario: Retuning the scale is shown as runnable code

- **WHEN** a reader looks at the typography page's theming example
- **THEN** it shows unlayered CSS overriding a `--nf-typography-*` property on `:root`, and explains that an unlayered override wins over the library's layer without extra specificity

#### Scenario: The scale is demonstrated on a standalone page

- **WHEN** a reader wants to see the type scale actually working
- **THEN** the typography page links to a standalone example page that loads `astro-nosferatu/styles/index.css` and no documentation-site CSS
- **AND** that page renders an `h1`, `h2`, `h3` and `p` sized by the scale, and reports the current viewport width together with each element's computed `font-size`, so resizing the window shows the sizes change

#### Scenario: The docs site's own layers are explained

- **WHEN** a reader notices that the headings of the documentation page itself are not sized by the scale
- **THEN** the typography page states that the documentation site declares its own cascade layers after importing the library, so the site's heading rules outrank `nosferatu.typography`
- **AND** it presents this as ordinary layer precedence rather than a defect, and as the reason the live demo lives on its own page

#### Scenario: The bounds are explained as real limits

- **WHEN** a reader looks at what `--nf-typography-viewport-min` and `--nf-typography-viewport-max` do
- **THEN** the typography page states that each element reaches its named minimum at the first width and its maximum at the second, and holds at that size outside the range
- **AND** it shows how to opt one element out of the scale entirely by setting its resolved `--nf-typography-font-size-*` property to a constant

#### Scenario: Opting out is documented

- **WHEN** a reader does not want the library sizing their text or setting their font
- **THEN** the styles page shows importing `tokens.css` and `reset.css` individually in place of `index.css`, notes that files imported on their own are not layered, and states that the font properties come with `typography.css`
- **AND** it shows that a reader who wants one token group alone imports `colors/index.css`, `shadows.css`, `spacings.css` or `borders.css` directly rather than `tokens.css`

#### Scenario: The browser-support caveat is stated

- **WHEN** a reader looks at the typography page's scale section
- **THEN** it states that the scale relies on the CSS `progress()` function, that browsers without it fall back to their own heading and paragraph sizes, and that the scale is therefore progressive enhancement rather than a guaranteed appearance

### Requirement: Docs text uses the library's base fonts

In both its light and dark themes, the documentation site SHALL set its body and interface text — paragraphs, headings, sidebar, top bar, table of contents and search — in the library's general font, and its code — inline code and fenced code blocks — in the library's code font, served by the site's own origin rather than from a third-party font host at page-view time. The site SHALL declare the three families to Astro's font configuration against the library's three property names, using the Fontsource API family names `Outfit`, `Jost` and `Geist Mono` for those entries, and feed its own theme from `--nf-font-family` and `--nf-font-family-code-blog-post` rather than naming a family of its own, so that the docs demonstrate the path a consumer follows. Because Starlight renders the document head, the site SHALL render Astro's `Font` components through a head-component override, and SHALL import no Fontsource package in its stylesheet list. The library SHALL still load no font on the site's behalf.

#### Scenario: Plain text is in Outfit

- **WHEN** a reader inspects a body paragraph, a heading, a sidebar link and a table-of-contents link, in either theme
- **THEN** each one renders in Outfit — the family the site declared for `--nf-font-family`, under whatever internal name the build registered for it — and no text falls through to the system stack

#### Scenario: Code is not in Outfit

- **WHEN** a reader inspects inline code and the code inside a fenced code block
- **THEN** each renders in the family the site declared for `--nf-font-family-code-blog-post`, and no code renders in Outfit

#### Scenario: The theme reads the library's properties

- **WHEN** the docs site's own theme stylesheet is inspected
- **THEN** its font variables are defined from `var(--nf-font-family)` and `var(--nf-font-family-code-blog-post)`, and no font family name is written literally in the site's CSS

#### Scenario: The fonts are configured, not imported

- **WHEN** the docs site's `astro.config.mjs` is inspected
- **THEN** it declares the three families against `--nf-font-family`, `--nf-font-family-blog-post` and `--nf-font-family-code-blog-post`, and its stylesheet list carries no `@fontsource-variable/*` entry

#### Scenario: The configuration uses Fontsource API family names

- **WHEN** the docs site's `astro.config.mjs` is inspected
- **THEN** the three font entries use `name: "Outfit"`, `name: "Jost"` and `name: "Geist Mono"`, with no `Variable` suffix in any `name` field

#### Scenario: The head override renders the faces

- **WHEN** a documentation page is rendered
- **THEN** its head contains the `@font-face` rules for the three families, produced by the site's own build rather than by a library stylesheet

#### Scenario: Font is self-hosted

- **WHEN** a reader loads a documentation page with the browser's network panel open
- **THEN** the font files are requested from the docs site's own origin, and no request goes to a font CDN

### Requirement: Typography is documented on its own page

The documentation site SHALL document the library's typography on a dedicated page reachable from the sidebar, and that page SHALL own the type scale, the three font families, the ways to obtain them and the ways to replace or decline them, so the styles page carries only a handoff to it. The page SHALL use Fontsource API family names in configuration and the npm published family names in its stacks, with Jost as the article family.

#### Scenario: The page is reachable from the sidebar

- **WHEN** a reader browses the docs site's sidebar
- **THEN** a Typography entry lists the page, and following it opens the page

#### Scenario: The Astro configuration is shown as a copyable snippet

- **WHEN** a reader wants the actual fonts
- **THEN** the page shows an `astro.config.mjs` snippet declaring the three families with `fontProviders.fontsource()`, with `cssVariable` set to exactly `--nf-font-family`, `--nf-font-family-blog-post` and `--nf-font-family-code-blog-post`, and with `name` set to the Fontsource API family names `Outfit`, `Jost` and `Geist Mono`

#### Scenario: The configuration names omit the Variable suffix

- **WHEN** a reader inspects the `name` values in the Astro configuration snippet
- **THEN** none ends with `Variable`, even though the documented CSS stacks begin with names such as `Jost Variable`

#### Scenario: The weights and styles the library needs are named

- **WHEN** a reader copies the configuration snippet
- **THEN** the page states the weight range the library's typography needs — enough to cover `strong` and the `600` the controls use — that italics are needed for article emphasis and figure captions, and that a generic fallback is listed so the build can generate a metric-matched fallback font

#### Scenario: The layout's behaviour is stated

- **WHEN** a reader uses `BlogArticle`
- **THEN** the page states that the layout requests each of the three families the consumer declared, so no `Font` render and no font import is needed in the project, and links to the layout page

#### Scenario: The snippet for a project without the layout is shown

- **WHEN** a reader does not use `BlogArticle`
- **THEN** the page shows where to render Astro's `Font` component themselves — in their own document head, or inside the `slot` that `BaseHead` renders — together with the preload hint, and states that a page which renders none of them keeps the system stacks

#### Scenario: The two routes are distinguished

- **WHEN** a reader compares the font configuration route with installing the Fontsource packages
- **THEN** the page states that the configuration route needs no package installed and lets the build choose subsets and preloads, that the package route remains supported through optional peer dependencies, and that the library ships no font file on either route
