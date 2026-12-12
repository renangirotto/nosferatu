# Spec Delta

## MODIFIED Requirements

### Requirement: BaseHead renders the document metadata

The library SHALL publish `BaseHead`, a fragment intended for `BaseHtml`'s `head` slot, which takes a required `title` string, an optional `description` string and an optional `imageSocialMedia` string. It SHALL render, as direct children of the head it is placed in:

- `<meta charset="utf-8">`, `<meta name="color-scheme" content="dark light">`, a `generator` meta naming the Astro version that built the page, and `<meta name="viewport" content="width=device-width,initial-scale=1">`
- `<link rel="icon" type="image/svg+xml" href="/favicon.svg">`
- a `<link rel="canonical">` to the current page's canonical URL
- `<title>` and `<meta name="title">` holding `title`, and, when `description` is supplied, `<meta name="description">` holding `description`
- Open Graph metadata: `og:type` of `website`, `og:url` of the current page URL, `og:title`, and `og:description` when `description` is supplied
- Twitter metadata: `twitter:card` of `summary_large_image`, `twitter:url` of the current page URL, `twitter:title`, and `twitter:description` when `description` is supplied

When `description` is omitted, the three description tags — the description meta, `og:description` and `twitter:description` — SHALL NOT be rendered, and no tag SHALL be emitted with an empty `content` attribute in their place. When `imageSocialMedia` is supplied, it SHALL additionally render `og:image` and `twitter:image`, each holding `imageSocialMedia` resolved to an absolute URL against the current page URL, so a relative path such as `/og.png` is published as a full URL. When it is omitted, neither image tag SHALL be rendered. `BaseHead` SHALL NOT render `<head>` itself, SHALL NOT load any font, and SHALL expose no prop for the favicon, the Open Graph type or the Twitter card type.

#### Scenario: The metadata set is rendered

- **WHEN** a reader opens a page whose head is `BaseHead` with a title and a description and views the source
- **THEN** the head contains the charset, color-scheme, generator and viewport metas, the favicon link, the canonical link, the title element and title meta, the description meta, the four `og:` tags and the four `twitter:` tags listed above

#### Scenario: An absent description renders no description tags

- **WHEN** a page renders `BaseHead` with a `title` and no `description`
- **THEN** the head carries the title element and the title meta, and carries no `meta[name="description"]`, no `og:description` and no `twitter:description`
- **AND** no tag is rendered with an empty `content` attribute

#### Scenario: The social image is optional

- **WHEN** a page renders `BaseHead` without `imageSocialMedia`
- **THEN** the head contains no `og:image` and no `twitter:image` tag
- **AND WHEN** the same page renders `BaseHead` with `imageSocialMedia="/og.png"`
- **THEN** the head contains an `og:image` and a `twitter:image` whose content is the absolute URL of `/og.png` for that page's origin

#### Scenario: title and description are required

- **WHEN** a consuming project renders `BaseHead` without `title` and runs `astro check`
- **THEN** the check reports the missing required prop
- **AND WHEN** the same project renders `BaseHead` with a `title` and no `description`
- **THEN** the check reports no missing prop

#### Scenario: No font is loaded

- **WHEN** the network requests of a page built from `BaseHead` are inspected
- **THEN** the page requests no font file on the library's behalf, and a consumer wanting one adds it through `BaseHtml`'s `head` slot
