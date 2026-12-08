# Spec Delta

## MODIFIED Requirements

### Requirement: NavLogo content API and appearance

The library SHALL publish `NavLogo` at `astro-nosferatu/components/NavLogo.astro`. It SHALL render an `a` carrying the class `nf-nav-logo`, with `href` defaulting to `/`. It SHALL accept every native `a` attribute, forward it, and merge a consumer `class` with `nf-nav-logo`. It SHALL take **either** a `text` prop, rendered as the link's text, **or** both `src` and `alt`, rendered as an `img` inside the link. Passing both `text` and `src`, neither of them, or `src` without `alt`, SHALL be a type error.

By default logo text SHALL be bold and larger than body text: `1.5rem`, weight `700`, in the surrounding text color. Each of those values SHALL be overridable through a component-scoped custom property, read where it is used with the default as its fallback, so a consumer can set it on the logo or on an enclosing element:

- `--nf-nav-logo-font-size`, falling back to `1.5rem`
- `--nf-nav-logo-font-weight`, falling back to `700`
- `--nf-nav-logo-color`, falling back to `inherit`

With none of them set, the logo text SHALL render with the default size, weight and inherited color. A logo image SHALL be `32px` tall by default, overridable through `--nf-nav-logo-block-size`, with its width following its aspect ratio.

#### Scenario: Text logo

- **WHEN** a consumer renders `<NavLogo text="Nosferatu" />`
- **THEN** the output is `<a href="/" class="nf-nav-logo">` containing `Nosferatu`, at `1.5rem`, weight `700`, in the inherited text color

#### Scenario: Image logo

- **WHEN** a consumer renders `<NavLogo src="/logo.svg" alt="Nosferatu" href="/home" />`
- **THEN** the link points to `/home` and contains an `img` with that `src` and `alt`, `32px` tall

#### Scenario: Ambiguous logo is a type error

- **WHEN** a consumer writes `<NavLogo text="A" src="/a.svg" alt="A" />` or `<NavLogo src="/a.svg" />` in an `.astro` file and runs `astro check`
- **THEN** the check fails

#### Scenario: Consumer class is merged

- **WHEN** a consumer renders `<NavLogo class="site-logo" text="Nosferatu" />`
- **THEN** the anchor carries both `nf-nav-logo` and `site-logo`

#### Scenario: Text styling is themable on the logo

- **WHEN** a consumer sets `--nf-nav-logo-font-size: 2rem`, `--nf-nav-logo-font-weight: 400` and `--nf-nav-logo-color: var(--nf-red-l-50)` on a class on a text `NavLogo`
- **THEN** the link's computed font size is `2rem`, its weight is `400` and its text is red, in both light and dark schemes

#### Scenario: An ancestor can theme the logo

- **WHEN** a consumer sets the three properties on a class on a `Navbar` that contains a text `NavLogo` in `slot="nav-logo"`
- **THEN** the logo text takes the ancestor's size, weight and color, although no property is set on the logo itself

### Requirement: Navigation item lists

The library SHALL publish `NavItemsDesktop` and `NavItemsMobile` at `astro-nosferatu/components/NavItemsDesktop.astro` and `astro-nosferatu/components/NavItemsMobile.astro`. Each SHALL take a required `items` prop typed `NavItem[]` and render a `ul` (class `nf-nav-items-desktop` / `nf-nav-items-mobile`) with one `li` per item, in the given order. Each `li` SHALL hold an `a` that links to the item's `href`, with the item's `text` as its label. When the item has an `icon`, it SHALL be rendered before the text, on the inline-start side, `22px` square, with a stroke width of `2`, hidden from assistive technology.

A link SHALL be current when `current` is `true`, or when `current` is not `false` and the link's `href` resolves to the same path as the page the list is rendered on. The comparison SHALL apply only to internal absolute paths (a leading `/` but not `//`), SHALL ignore trailing slashes on both sides, and SHALL ignore a query string or fragment on the `href`; it SHALL NOT match a subpath (`/articles` is not current on `/articles/first`), another origin, a relative path or a bare fragment. A current link SHALL carry `aria-current="page"` and SHALL take its text and icon color from the navbar's active color; no other link SHALL carry `aria-current`. Both SHALL accept every native `ul` attribute, forward it, and merge a consumer `class`. Since the two components are independent, a consumer SHALL be able to give the desktop and mobile lists different items, order and icons.

`NavItemsDesktop` SHALL lay its items out in a row with no gap between them. Each link SHALL have `14px` block padding, `16px` inline padding and `1rem` text.

`NavItemsMobile` SHALL stack its items vertically, each link spanning the list's full inline size with `16px` padding on both axes, `1rem` text and centred content. Each item SHALL have a `1px` solid bottom border in the navbar's border color.

Both lists' links, other than the current one, SHALL inherit the surrounding text color, and SHALL show a visible `:focus-visible` outline.

#### Scenario: Items render in order with optional icons

- **WHEN** a consumer renders `<NavItemsDesktop items={[{ text: "Home", href: "/", icon: HomeIcon }, { text: "Blog", href: "/blog" }]} />`
- **THEN** the output is a `ul.nf-nav-items-desktop` with two links in that order, the first with the icon before `Home`, the second with text only

#### Scenario: Exact path marks the current item

- **WHEN** the page path is `/articles` and a consumer renders either list with `[{ text: "Articles", href: "/articles" }, { text: "First", href: "/articles/first" }]`
- **THEN** only the `Articles` link carries `aria-current="page"` and is drawn in the active color

#### Scenario: A subpath is not a match

- **WHEN** the page path is `/articles/first` and the list holds `[{ text: "Articles", href: "/articles" }, { text: "First", href: "/articles/first" }]`
- **THEN** only the `First` link carries `aria-current="page"`, and `Articles` does not

#### Scenario: Trailing slashes do not matter

- **WHEN** the page path is `/articles/` and the item's href is `/articles`, or the page path is `/articles` and the item's href is `/articles/`
- **THEN** the item is current in both cases

#### Scenario: Query and fragment are ignored

- **WHEN** the page path is `/articles` and an item's href is `/articles?page=2` or `/articles#comments`
- **THEN** the item is current

#### Scenario: Explicit current overrides the URL

- **WHEN** the page path is `/articles` and the list holds `[{ text: "Articles", href: "/articles", current: false }, { text: "Blog", href: "/blog", current: true }]`
- **THEN** only `Blog` carries `aria-current="page"` and the active color; `Articles` does not, although its href matches

#### Scenario: Current item is marked

- **WHEN** the page path is `/about` and a consumer passes `[{ text: "Home", href: "/" }, { text: "Blog", href: "/blog", current: true }]` to either list
- **THEN** only the `Blog` link carries `aria-current="page"`, and it is drawn in the active color

#### Scenario: Non-path links never match by URL

- **WHEN** the page path is `/articles` and items link to `https://example.com/articles`, `articles`, or `#top`
- **THEN** none of them is current

#### Scenario: Desktop spacing

- **WHEN** a rendered desktop item link is inspected
- **THEN** its padding is `14px 16px`, its font size is `1rem`, and there is no gap between adjacent items

#### Scenario: Mobile spacing and border

- **WHEN** a rendered mobile item is inspected in light and then dark schemes
- **THEN** its link fills the list's width with `16px` padding and `1rem` text, and its bottom border is `1px` solid, in `--nf-grey-l-30` in light and `--nf-grey-d-120` in dark

#### Scenario: Different lists for desktop and mobile

- **WHEN** a consumer passes `[Home, Blog]` to `NavItemsDesktop` and `[Blog, Home, About]` to `NavItemsMobile` in the same `Navbar`
- **THEN** the desktop row shows `Home, Blog`, and the opened menu shows `Blog, Home, About`

#### Scenario: Missing items is a type error

- **WHEN** a consumer writes `<NavItemsMobile />` in an `.astro` file and runs `astro check`
- **THEN** the check fails
