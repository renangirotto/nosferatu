# Spec Delta

## MODIFIED Requirements

### Requirement: Base font families are named, never loaded

The library SHALL name three base font families and one default weight as `:root` custom properties declared in `typography.css`: `--nf-font-family` for the page's general text, `--nf-font-family-blog-post` for article prose, `--nf-font-family-code-blog-post` for code, and `--nf-font-weight`, whose value SHALL be `400`. Each family property SHALL hold a complete font stack whose first entry is the variable-font family name published by the matching Fontsource package, followed by the static family name, followed by the system stack the library used before: `Outfit Variable`, `Outfit` then the system sans stack for `--nf-font-family`; `Jost Variable`, `Jost` then the same system sans stack for `--nf-font-family-blog-post`; `Geist Mono Variable`, `Geist Mono` then the system monospace stack for `--nf-font-family-code-blog-post`.

The library's stylesheets SHALL NOT load these fonts. No library stylesheet SHALL publish a font file, declare an `@font-face` rule, or request anything from a font host. Obtaining the font files is the consumer's choice: when the consumer loads a matching family — by installing the Fontsource package, by declaring the family to Astro's font configuration, by their own `@font-face`, or because the family is installed locally — text renders in it, and when they do not, every stack falls through to the system font it ends with, with no network request, no layout shift and no error.

The library's layouts MAY hand these same families to the consumer's Astro font configuration, so that a consumer who declares them there gets the fonts without importing a package or writing a rule. That request SHALL be made only for a family the consumer declared, and SHALL leave the stylesheet contract above intact: the properties remain executable defaults with no font file of the library's own, and the `@font-face` rules a configured page receives are produced by the consumer's Astro build from the fonts it resolved.

#### Scenario: The article stack names Jost

- **WHEN** the library's `typography.css` is inspected
- **THEN** `--nf-font-family-blog-post` begins with `Jost Variable`, then `Jost`, followed by the system sans stack, and no longer names Plus Jakarta Sans

#### Scenario: Fonts opted in

- **WHEN** a consuming Astro project imports `astro-nosferatu/styles/index.css` and also imports `@fontsource-variable/outfit`, `@fontsource-variable/jost` and `@fontsource-variable/geist-mono`
- **THEN** page text renders in Outfit, `BlogArticle` prose in Jost and `BlogArticle` code in Geist Mono

#### Scenario: Fonts opted in through the Astro font configuration

- **WHEN** a consuming Astro project imports `astro-nosferatu/styles/index.css`, declares the three families to Astro's font configuration against the library's three property names, and builds a page from `BlogArticle`
- **THEN** page text renders in Outfit, the article's prose in Jost and its code in Geist Mono, and the page's own stylesheets declare no `@font-face`

#### Scenario: Fonts not opted in

- **WHEN** a consuming Astro project imports `astro-nosferatu/styles/index.css` and neither installs a Fontsource package nor declares a family to Astro's font configuration
- **THEN** the page renders in the system sans font and code in the system monospace font, exactly as before this change
- **AND** the browser's network panel shows no request for a font file originating from the library

#### Scenario: Either Fontsource flavour works

- **WHEN** a consumer installs the static `@fontsource/outfit` instead of `@fontsource-variable/outfit`
- **THEN** the page still renders in Outfit, because the stack names the static family after the variable one

#### Scenario: A consumer substitutes their own font

- **WHEN** a consumer sets `--nf-font-family` on `:root` in unlayered CSS to a family they load themselves
- **THEN** every element that takes the general font renders in it, without overriding a single element rule

#### Scenario: No font file is published

- **WHEN** the published tarball is inspected, or the library's stylesheets are searched for `@font-face` or a font-host URL
- **THEN** no `.woff`, `.woff2`, `.ttf` or `.otf` file is present, no library stylesheet contains an `@font-face` rule, and no font-host hostname appears
