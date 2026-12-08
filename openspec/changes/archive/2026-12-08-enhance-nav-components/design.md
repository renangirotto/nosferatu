# Design

## Context

See `proposal.md` for motivation and `specs/` for the requirements. The published components are source, self-styled in scoped `<style>` blocks, with no runtime JavaScript; the docs site is the integration test. `NavLogo`'s three text declarations are literals today. `NavItemsDesktop` and `NavItemsMobile` set `aria-current` only from `item.current`, and the active color comes from a shared `[aria-current="page"]` rule, so nothing else about their styling depends on the flag.

`component-build` step 5 says a component declares its real value in a custom property and reads it bare rather than hiding the default in a `var()` fallback, with three ancestor-theming exceptions. Step 1 forbids adding a `.ts` helper file for a component. `component-doc` lists a native attribute only when the component sets its default. Astro components read the page URL from `Astro.url` in the frontmatter, both during a static build and in SSR.

## Goals / Non-Goals

**Goals:**

- Theme the logo text through the same inherited-property pattern the navbar already uses.
- Make the current item follow the page path without per-page data, while keeping `current` as the override.
- Keep the change component-local: no token, stylesheet, export or markup-shape change.

**Non-Goals:**

- Prefix/section matching, an `activePath` prop, or any runtime script.
- Landing the component and its docs in separate changes.

## Decisions

### 1. The logo's three properties are read with fallbacks, not declared on the root

`font-size: var(--nf-nav-logo-font-size, 1.5rem)`, `font-weight: var(--nf-nav-logo-font-weight, 700)`, `color: var(--nf-nav-logo-color, inherit)`.

The fallback is deliberate: a declaration on `.nf-nav-logo` would set the value on the element and block a value set on an ancestor, which is the main use case (`<Navbar class="branded">` themes its logo). This is the reason `Container`'s width and `ReadingProgress`'s offset are read through fallbacks, extended from one value to three. `--nf-nav-logo-block-size` keeps the declared pattern, so the file shows both shapes knowingly. The design upholds invariant 5 (the values stay component-local and are read by the component's own scoped rules), invariant 1 (`--nf-` prefix) and invariant 6 (no public path changes), and adds no palette token, so invariant 2 is untouched.

_Alternative:_ declare the three on `.nf-nav-logo`, as `--nf-nav-logo-block-size` is. Rejected: an ancestor class would then lose to the element's own declaration, the exact override problem `component-build` step 4's exception note describes.

_Consequence:_ `component-build` step 5's exception list gains the three properties with the ancestor-theming reason, so a later reader does not "fix" them into declarations. That is the only styling-convention bend for the logo.

### 2. `--nf-nav-logo-color` falls back to `inherit`, not a palette token

The logo currently inherits the surrounding text color — inside a `Navbar`, the bar's text color. A palette default would change the resting appearance and break that harmony. `inherit` is a valid `var()` fallback and keeps both the standalone and in-navbar renderings identical to today.

_Alternative:_ fall back to `currentColor`. Equivalent in effect, but `inherit` states the actual behavior.

### 3. No new class prop; document the existing merge

`Props = HTMLAttributes<'a'> & …` already includes `class`, and `class:list={['nf-nav-logo', className]}` merges it. Restating `class?: string` in the union would duplicate the native type and could drift from it. The change adds the `class` row to the docs table and a scenario, which makes the behavior discoverable and checkable without touching the API.

This bends `component-doc`'s "list a native attribute only when the component sets its default" rule. The merge is component behavior rather than plain forwarding, and the user asked for the class to be documented, so the `documentation-site` delta makes the `NavLogo` table exception explicit.

_Alternative:_ a `logoClass` prop. Rejected: a second way to do the same thing, with no behavior the native path lacks.

### 4. Current detection is a normalized exact path match, computed in each list

Each list computes the current path once from `Astro.url.pathname` and decides per item: `current ?? matchesPath(href)`. `matchesPath` accepts only an internal absolute href (`href.startsWith('/') && !href.startsWith('//')`), resolves it with `new URL(href, Astro.url).pathname` (which drops query and fragment), and compares after stripping trailing slashes (`path.replace(/\/+$/, '') || '/'`). `current: false` therefore suppresses a match and `true` forces one.

- Only internal absolute paths: `#` items (the docs demos) and external links must not light up. Resolving every href would make `#top` — a same-page link — match the current path, and an external URL could match by its pathname.
- Normalize trailing slashes: Astro serves `/articles` and `/articles/` as the same page (`trailingSlash: "ignore"` by default), and the built page URL may carry the slash, so a raw comparison would silently fail.
- Query and fragment are dropped by `URL.pathname`; a nav link to `/articles?page=2` is still the articles page.
- The check is a small function duplicated in the two frontmatters instead of a shared module: `component-build` step 1 forbids a `.ts` helper for a component, and the two lists are independent by design. A comment in each names the other so the rule stays in sync; the spec pins identical behavior.

Upholds invariant 5 (frontmatter and the existing scoped rules only; no selector reaches outside) and invariant 6 (no new public path). The markup shape, props and CSS stay as they are.

_Alternative:_ raw string comparison of `href` and `Astro.url.pathname`. Rejected: a trailing slash would break the match on one side or the other. _Alternative:_ prefix matching. Rejected by the requirement. _Alternative:_ resolving every href. Rejected: `#` and external links would match by pathname.

### 5. `current` keeps its type and wins per item

`NavItem` stays `{ text, href, icon?, current?: boolean }`; only its doc comment changes. Each item decides independently: explicit `true` or `false` wins, `undefined` falls back to the URL. Two items with the same matching href both become current, and an item forced `true` does not stop another matching item from being current — the data author controls uniqueness. This is the least surprising reading of "add control": nothing that was current stops being current, and nothing that was suppressed becomes current.

_Alternative:_ remove the flag and rely on the URL alone. Rejected: breaking for existing consumers, and it would make the docs demos and prefix-style cases impossible to express.

### 6. The Navbar color and the lists' styling need no change

The active color already keys on `[aria-current="page"]` in both lists, so setting the attribute is the whole integration. The lists remain usable outside a `Navbar`, where the existing purple fallback applies.

### 7. The docs page demonstrates the rule with a self-link

The `Props` section's `NavItem` text states the rule, and a live example includes an item whose `href` is the docs page's own path (`/components/navbar/`), so its automatic current state is visible without a navigation. The `Usage` demo keeps its explicit `current: true` items, which also shows the override.

## Risks / Trade-offs

- [An item with no `current` now highlights on a matching page where it previously did not] → That is the feature; `current: false` opts out, and the docs state both.
- [Duplicated matching code can drift between the two components] → Both copies are comment-linked and the spec pins identical behavior; a change to the rule touches both files.
- [The site `base` is part of `Astro.url.pathname`; an href without the base would not match] → The same omission would already produce a broken link, so the docs say links must be internal absolute paths that include the base.
- [A persisted navbar or a client-side shell is not rebuilt on route change] → It keeps the built URL's current state; the docs note that per-route rendering refreshes it. This is a non-goal rather than a hidden failure.
- [Ignoring the query string marks `/articles?page=2` current on `/articles`] → Accepted: the requirement and the docs define matching by path.
- [The logo defaults appear only at the use sites] → One use site per property, and the `component-build` exception note.
- [The logo `class` row bends `component-doc`'s native-attribute rule] → The merge is component behavior, and the `documentation-site` delta makes the exception explicit.
- [`inherit` in a `var()` fallback may read as a mistake] → The skill note and the spec scenario pin it.
