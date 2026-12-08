# Spec Delta

## MODIFIED Requirements

### Requirement: Navbar page documents the component set

A single page, `Navbar`, SHALL document `Navbar`, `NavLogo`, `NavItemsDesktop`, `NavItemsMobile` and `NavSocial` together, and SHALL follow the component page structure, with these adaptations:

- Before `Usage`, a warning SHALL say that the navbar is sticky, and that it must be placed directly in the page flow (for example, as a child of `body`), because it stops sticking once its parent scrolls away.
- `Usage` SHALL show, in one code block, the imports of all five components and a `Navbar` filling every named slot, followed by that navbar rendered live. The docs content column is narrower than the `856px` breakpoint, so the live demo shows the mobile arrangement. `Usage` SHALL also link to a standalone example page.
- The standalone example page, at `/examples/navbar/`, SHALL render a `Navbar` at the full viewport width, as a direct child of `body`, above content long and colorful enough that the reader sees the desktop arrangement on a wide screen and the navbar sticking on scroll. Like the other example pages, it SHALL load the library's styles and not the docs site's.
- `Color variants` SHALL say that `color` changes only the current item and falls back to purple, and SHALL render one navbar per `color` value, wide enough to show the desktop links, so each current item shows its color without opening a menu.
- A `States` section SHALL have an `Open` subsection, where the reader can open and close the mobile menu from a live demo.
- An `Icons` section SHALL show items with icons in both lists.
- `Props` SHALL have one third-level subsection per component, each with its own four-column table and the line naming the native element it forwards. The `Navbar` subsection SHALL also name its four slots. The `NavLogo` subsection SHALL list `class` (`string`, optional, no default) and say that a consumer `class` is merged with `nf-nav-logo`. The `NavItem` type SHALL be shown once, followed by the current-item rule: a link is current when its `href` is an internal absolute path with the same path as the page (a trailing slash, query string and fragment aside), `current: true` forces it and `current: false` suppresses it. A live example SHALL include an item whose `href` is the page's own path, so the automatic current state is visible.
- `CSS Variables` SHALL list every overridable `--nf-navbar-*` and `--nf-nav-*` property, including the four navbar color properties and `--nf-nav-logo-block-size`, `--nf-nav-logo-font-size`, `--nf-nav-logo-font-weight` and `--nf-nav-logo-color`, and `Theming` SHALL show one live customization through them, setting at least one `--nf-nav-logo-*` property.

#### Scenario: Warning is visible

- **WHEN** a reader opens the Navbar page
- **THEN** a warning callout above `Usage` says the navbar is sticky and must sit directly in the page flow

#### Scenario: The example page shows the desktop arrangement

- **WHEN** a reader on a `1440px` screen follows the example link from `Usage`, then scrolls the example page
- **THEN** they see the desktop arrangement, and the navbar stays pinned to the top

#### Scenario: The inline demo shows the mobile arrangement

- **WHEN** a reader on a `1440px` screen looks at the `Usage` demo
- **THEN** they see the mobile arrangement, with a burger that opens the menu

#### Scenario: The menu opens from the docs

- **WHEN** a reader in a supporting browser activates a burger on the page
- **THEN** the mobile menu slides in with the demo's mobile items, and closes on Esc or a click outside it; the `Open` state says that a mid-page demo's menu covers its burger and links to the example page, where the burger closes it

#### Scenario: One props table per component

- **WHEN** a reader looks at the `Props` section
- **THEN** it has a subsection for each of `Navbar`, `NavLogo`, `NavItemsDesktop`, `NavItemsMobile` and `NavSocial`, each with a Prop/Type/Required/Default table

#### Scenario: The logo class and text properties are documented

- **WHEN** a reader looks at the `Props` → `NavLogo` table and at the `CSS Variables` section
- **THEN** the table has a `class` row, the section lists `--nf-nav-logo-font-size`, `--nf-nav-logo-font-weight` and `--nf-nav-logo-color`, and the `Theming` demo visibly changes the logo text through them

#### Scenario: The current-item rule is documented

- **WHEN** a reader looks at the Navbar page's `Props` section
- **THEN** the text after the `NavItem` type explains the exact-path match and the `current` override, and the live example highlights the item whose `href` is the page's own path
