# Proposal

## Why

`NavLogo`'s text is fixed at `1.5rem`, weight `700` and the inherited color, so a consumer who needs a different wordmark has to override the component from a stylesheet, with no documented theming hook. `NavItemsDesktop` and `NavItemsMobile` mark an item current only when its data carries `current: true`, so a navbar does not follow the page the reader is on unless every page passes its own flag by hand.

## What Changes

- `NavLogo` reads three new component-scoped custom properties at the point of use, keeping today's values as the fallbacks:
  - `--nf-nav-logo-font-size`, falling back to `1.5rem`
  - `--nf-nav-logo-font-weight`, falling back to `700`
  - `--nf-nav-logo-color`, falling back to `inherit`

  A consumer sets one directly on the logo for a one-off, or once on a wrapper — a `Navbar` class, for example — and it reaches the logo by inheritance. The markup does not change, no new prop is added, and an unthemed logo renders exactly as it does today.

- `NavItemsDesktop` and `NavItemsMobile` mark a link current from the page path:
  - A link is current when its `href` is an internal absolute path (`/articles`) whose path matches the path of the page the list is rendered on exactly. One or more trailing slashes are ignored on both sides; a query string or fragment on the `href` is ignored.
  - `/articles` is current on `/articles` and not on `/articles/first`. There is no prefix or section matching.
  - `current: true` still forces an item and `current: false` suppresses its URL match; when omitted, the URL decides. The `NavItem` shape and both components' props are unchanged.
- The Navbar documentation page adds a `class` row to the `NavLogo` props table and says that a consumer `class` is merged with `nf-nav-logo`; adds the three logo properties to `CSS Variables`; extends the `Theming` demo so the logo text visibly changes; and explains the current-item rule, with a live example whose `href` is the page's own path.
- The `library-styles` delta modifies "NavLogo content API and appearance" and "Navigation item lists"; the `documentation-site` delta modifies "Navbar page documents the component set".

Consumer-visible: yes, additive. The NavLogo output is identical until a consumer sets one of its properties. In the item lists no link loses a marking its data asked for: `current: true` still forces, `current: false` still suppresses, and only an item with no `current` gains highlighting when its href matches — which is the feature. No class name, prop shape, token, export or published file set changes, so this is not a breaking change and needs no major version bump.

## Non-goals

- Prefix or section matching: `/articles` is not current on `/articles/first`, even though the reader is inside that section. A consumer who wants that marks the item with `current: true`.
- Following a client-side route change without a document swap. The lists read the page URL when they are rendered (at build or on the server); a navbar persisted across a client-side navigation keeps its built state. Pages rendered per route, including Astro View Transitions that swap the document, get the right state.
- An `activePath` / `autoCurrent` prop or a global switch. URL detection is the default; `current` is the per-item override.
- Matching external, relative or fragment-only links against the page path.
- A new `class` prop. `NavLogo` already types `class` through `HTMLAttributes<'a'>` and merges it with `class:list`; the gap is documentation.
- `fontSize` / `fontWeight` typed props or an enumerated type scale.
- Changing `--nf-nav-logo-block-size` or the image logo's geometry.
- New library tokens or stylesheets. The logo properties are component-local.
- Theming the focus outline separately; it keeps reading `currentColor`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `library-styles`: "NavLogo content API and appearance" gains the three text-theming properties and their defaults, and states the consumer-class merge with a scenario. "Navigation item lists" gains URL-based current detection and the `current` override precedence.
- `documentation-site`: "Navbar page documents the component set" requires the `NavLogo` props table's `class` row, the three logo properties in `CSS Variables`, a `Theming` demo that rethemes the logo, and the current-item rule with a live example.

## Impact

- `packages/ui/src/components/NavLogo.astro` — three declarations read a `var()` with the current value as the fallback.
- `packages/ui/src/components/NavItemsDesktop.astro` and `NavItemsMobile.astro` — a small `isCurrent` check in the frontmatter drives `aria-current`; the existing `[aria-current="page"]` color rules are reused unchanged.
- `packages/ui/src/types/components.ts` — the `current` doc comment describes the new precedence; the type shape is unchanged.
- `docs/src/content/docs/components/navbar.mdx` — one props row, three CSS-variable rows, the Theming demo, and the current-item prose with a live example.
- `.agents/skills/component-build/SKILL.md` — records the deliberate `var()` fallback as an exception to step 5.
- No `package.json` change, no new published files, no token or stylesheet change.
