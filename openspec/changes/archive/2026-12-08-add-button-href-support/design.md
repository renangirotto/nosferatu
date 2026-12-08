# Design

## Context

See `proposal.md` for motivation. The constraints that shape the approach:

- `Button.astro` is published as source, compiled by each consumer's Astro build, with `astro` `^7.0.0` as its only required peer. No build step, no test runner: `pnpm build` and `pnpm --filter docs check` are the only automated gates.
- `Button` types its props as `interface Props extends HTMLAttributes<'button'>` (Astro 7.4.1), and already destructures `"data-ui-color"` away so a consumer cannot inject an attribute the component owns.
- The library declares no anchor styling anywhere: `reset.css` and `typography.css` never touch `a`, so an anchor's underline and unvisited/visited colors come from the user agent.
- Invariant 3 forbids raising specificity to win an override: unlayered consumer CSS must keep beating library CSS.
- `NavLogo.astro` already declares a non-object `type Props` (`HTMLAttributes<'a'> & (A | B)`), so a union `Props` is a pattern this repository has already proven with `astro check`.

## Goals / Non-Goals

**Goals:**

- One component, one class list, one set of styles: a link and a button of the same `color` are visually identical and share every state.
- The element choice is decided by the `href` prop and expressed in the types, so a wrong pairing fails `astro check` instead of rendering quietly.
- No new public CSS surface: no new custom property, no selector on a bare `a`, no change to the three color properties.

**Non-Goals:**

- A polymorphic component or an `as` prop (see proposal's Non-goals).
- A second stylesheet, a `Link.astro` component, or a duplicated copy of `.nf-button`.
- Any behaviour for a disabled anchor.
- Making the link win against a consumer's own unlayered link CSS.

## Decisions

### 1. Props are a discriminated union on `href`, not an intersection of both elements' attributes

```ts
interface ButtonProps extends HTMLAttributes<"button"> {
	color?: ColorPalette;
	href?: undefined;
}

interface LinkProps extends HTMLAttributes<"a"> {
	color?: ColorPalette;
	href: string;
}

type Props = ButtonProps | LinkProps;
```

`interface Props extends HTMLAttributes<'button'>, HTMLAttributes<'a'>` cannot work: both intrinsic element types declare `type` (`'button' | 'submit' | 'reset'` against a MIME string), and TypeScript rejects an interface that inherits two incompatible declarations of one property. An intersection has the same problem at the use site, and it would additionally accept `disabled` on an anchor.

The union gives TypeScript's normal literal checking: the object literal passed to `<Button>` must be assignable to one member. `href` present and `disabled` present matches neither, so `astro check` reports it. This is exactly the guarantee the new `library-styles` requirement asks for.

`href?: undefined` in the button member is the discriminator. It also means `<Button href={cond ? "/x" : undefined}>` types as a button when the expression is undefined, which is the honest type.

Alternative rejected: a single interface accepting everything, with the element chosen at runtime. It compiles, but loses the whole point — `disabled` on a link would type-check and do nothing.

### 2. `href !== undefined` selects the element, not the truthiness of `href`

An empty `href` is a valid link to the current page, so the frontmatter branches on `href === undefined`. Writing `href ? … : …` would render an `<a href="">` as a `<button>`, silently dropping a legitimate prop value.

### 3. One root class, two markup branches, spread first in each

```astro
{href === undefined ? (
	<button {...attrs} data-ui-color={color} class:list={["nf-button", className]}>
		<slot />
	</button>
) : (
	<a {...attrs} href={href} data-ui-color={color} class:list={["nf-button", className]}>
		<slot />
	</a>
)}
```

`href` and `"data-ui-color"` are destructured out of `Astro.props`, so neither can appear twice on the element, and the derived attributes follow the spread as the component-build skill requires. The class stays `nf-button` on both elements, which is what makes the two forms one visual thing and keeps every consumer rule that targets `.nf-button` working for links too.

The rest type of a destructure from a union is a union of the two rest types. If `astro check` rejects spreading that union into one branch, the fix is a type assertion at the use site (`{...(attrs as HTMLAttributes<'button'>)}`), which is erased at build time and cannot change runtime output. Both branches must keep exactly the same class list and slot.

### 4. `type` leaves the component entirely

`type` stops being destructured and rendered. A consumer's `type` then reaches the element through `{...attrs}` exactly like any other native attribute, and a bare `<Button>` renders no `type` at all — so inside a form it submits.

Alternatives rejected:

- _Keep rendering `type = 'button'` and only drop the docs row._ Smallest behaviour delta, but it contradicts the requirement that the component sets no `type` of its own, and it leaves a magic default that the props table no longer explains.
- _Rename the default to a differently-named prop._ An invented API for a native attribute; the user asked for the opposite.

This is **BREAKING**: today `<Button>` inside a form never submits; afterwards it submits. Migration is adding `type="button"`, which the component now forwards like any other native attribute. Flagged in the proposal and in the archive summary, with a major version bump.

### 5. Link presentation is one declaration, not a new selector

`.nf-button` gains `text-decoration: none`. That is the whole CSS change for the link form:

- **Underline.** The UA draws it; a declaration on the class beats the UA's element-level rule without a second selector.
- **Visited color.** The UA's `:-webkit-visited` color is a UA-origin rule, so the class-level `color: var(--nf-button-accent-color, …)` already outranks it in both schemes. No `:visited` rule is needed, and none is added: a `&:visited` block would be a specificity raise (0,2,0) against a consumer's `a:visited` (0,1,1), which invariant 3 and the component-build skill forbid using to win an override.
- **States.** `:hover:not(:disabled)` and `:active:not(:disabled)` still match an anchor, because `:disabled` never matches an anchor — the guard is inert there rather than wrong. `:focus-visible` needs no guard at all. The `:disabled` block simply never matches a link, which the spec records as "the link form has no disabled state".
- **No element selector.** Nothing is written as `a.nf-button` or `a:any-link`; selecting by element name would also style a plain `<a>` on the page that happens to matter to the consumer, which invariant 5 rules out.

The boundary is deliberate and is what the spec states: these declarations are the _library's_ link styling. A consumer's own unlayered `a:hover { text-decoration: underline }` or `a:visited { color: … }` still wins, exactly as consumer CSS beats library CSS everywhere else in this project.

Alternative rejected: a `--nf-button-text-decoration` property so the underlined state could be chosen. It would add a name to the public theming API for a state nobody asked for; the archive guidance treats a custom property as public API and a rename as breaking.

### 6. Docs: a `Link` section, after `Icons` and before `Props`

The structure requirement allows one code block per section and one live render, so the link form cannot be folded into `Usage` without breaking its "one example" contract. A dedicated `Link` section is placed with the other conditional sections, after `States`/`Icons` and before `Props`, so every existing page's order is unchanged and Button gains one section in a fixed position.

The demo's `href` must be a real route on the docs site (a `/components/…` or `/` path), so a reader who clicks it lands on a page rather than a 404 — which also makes the visited-color check possible by hand. The demo keeps the `not-content` wrapper the other Button demos use, so Starlight's content link rules do not restyle the component being documented.

The stale example in the structure requirement ("a native attribute whose default the component sets, such as `type` on `Button`") becomes `href` on `NavLogo`, which still defaults a native attribute (`href = "/"`) and is listed in that page's props table. The same removal makes the `component-doc` skill's own requirement false in two places — its fixed section order has no `Link`, and it treats a forwarded native attribute as listable — so `component-authoring-skills` gets a delta beside the docs page, and the skill states the rule the Button page now follows: a native attribute the component merely forwards is documented by the element line, not as a prop.

### 7. Invariants upheld, and the one this design leans on

Upheld: 1 and 2 (no custom property or color token is added), 3 (no specificity raise, no `!important`, unlayered consumer CSS still wins), 4 (no stylesheet touched), 5 (scoped `<style>` only, both branches are the component's own markup), 6 (no import path or export change), 7 and 8 (no package or dependency change).

Bent: nothing. Decision 5 depends on the UA stylesheet losing to a class selector, which is the same assumption `NavLogo`'s existing `text-decoration: none` already relies on.

## Risks / Trade-offs

- **A union `Props` may make the template spread fail to type-check.** → Mitigation: the assertion in decision 3 is type-level only, and `NavLogo` proves union `Props` works under `astro check` in this repository. Verify with `pnpm --filter docs check`.
- **Dropping the `type="button"` default turns a form-safe button into a submitter.** → Mitigation: it is declared **BREAKING** in the proposal, stated in the docs page prose, and the props-table row that documented `type` is removed rather than silently kept; a consumer's `type` still passes through.
- **A consumer's global `a`/`a:visited`/`a:hover` CSS restyles a link `Button`.** → Accepted: this is the library's cascade contract, and the spec says the component removes link styling _of its own_. The alternative would be a specificity raise.
- **A link that looks exactly like a button misleads about semantics.** → Accepted: the element choice follows `href`, which is what a link is for; no `role="button"` is added, and the proposal records it as a non-goal.
- **The docs `Link` demo navigates away when clicked.** → Mitigation: point it at a real docs route, and keep the demo inside the `not-content` wrapper so the site's content styles do not leak in.
- **`Button` pages across archived changes keep asserting `type="button"`.** → Those deltas are history; only the live `openspec/specs` is amended, and the archive summary is where the major bump is flagged.
