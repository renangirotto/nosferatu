# Design

## Context

See `proposal.md` — Why. Constraints that shape the two components:

- The library ships `.astro` source compiled by the consumer's Astro build, so a component is one file with a scoped `<style>` block: no helper module, no second stylesheet, no barrel.
- `component-build`'s default shape expresses a value-selecting prop by setting `--nf-<component>-*` properties from a `[data-ui-*]` rule and reading them in the base class. `TextHighlight` is asked to have no such hook, and `Figure`'s theming surface is genuinely part of its API, so the two components answer that convention differently — deliberately.
- The docs site has no `public/` directory, so the `Figure` demos point at placeholder images from `placehold.co` rather than a committed asset.

## Goals / Non-Goals

**Goals:**

- Two components an MDX author can drop into prose with no configuration and no new class names to remember.
- Colors that resolve in both schemes from the palette alone, with no new token.
- A `Figure` that owns no image: full width by default, with the `<img>` and all of its attributes left to the author.

**Non-Goals:**

- No image element, no image props and no fallback `alt`: the component never renders, sizes or validates the `<img>`, so `alt`, `srcset`, `loading` and dimensions are the author's.
- No rich caption content: `caption` is plain text, with no markup, links or emphasis.
- No theming properties on `TextHighlight` and no shared base class between the two components.

## Decisions

### `TextHighlight` declares no custom properties, so its hues set background and color directly

The component's rules are its palette pairs: the base class sets the grey pair, and each `[data-ui-color]` rule sets `background-color` and `color` for its hue. There is no `--nf-text-highlight-*` property anywhere.

- This is the requested behaviour and it is also the simplest correct one for a wrapper that should not be themed: without a property there is nothing for an ancestor to reach, so the component cannot be indirectly re-colored — which is exactly the contract the docs page states.
- It is a deliberate departure from `component-build`'s "set properties from the `[data-ui-*]` rule" default. That default exists to keep ~120 declarations from exploding and to provide a theming hook; here the variation is eight hues × two declarations, the hook is explicitly unwanted, and the property would be public API the moment it existed.
- The grey default therefore lives on the base class instead of in a `var()` fallback. `component-build` forbids that only because a value declared on the element blocks an ancestor from theming an uncolored instance — a property that does not exist here, and a mechanism (`background-color`, `color`) that does not inherit, so an uncolored instance nested in a colored one is unaffected rather than wrongly tinted.
- The hue pairs are the palette's 25% tier behind solid text — `-l-40-25` / `-d-50-25` for the fill and `-l-60` / `-d-20` for the text, with yellow's dark text at `-d-30` — so a highlighted phrase reads as a tinted marker over the page rather than as an opaque button of that hue. The phrase is `inline-block` with 2px of inline padding, so the tint frames the glyphs instead of hugging the text box.

### `Figure` exposes three `--nf-figure-*` properties, declared on its root

`--nf-figure-medium-max-inline-size` (`560px`), `--nf-figure-caption-font-size` (`0.875rem`) and `--nf-figure-caption-color` (grey `light-dark()` pair) are declared on `.nf-figure` and read bare in the rules that use them. They are declared — not hidden in `var()` fallbacks — because each is this component's own geometry or typography and each should be discoverable from the top of the rule that owns it. A consumer re-tunes them through their own class on the figure, the same documented pattern `Callout` uses; per-instance overrides reach the element because the class and `.nf-figure` have equal specificity and the consumer's stylesheet comes later.

`0.875rem` was chosen over `14px` so the caption follows a reader's root font size, matching how the library expresses type elsewhere; at the default root size it is the requested `14px`.

### `size` is `full` (default) or `medium`, rendered as `data-ui-size`

An explicit `full` value, rather than "no attribute means full", keeps the attribute always present, gives the props table a default to print, and makes both documented values renderable in the docs demos. The base class fills the container (100%, no cap); only `[data-ui-size='medium']` adds the cap and `margin-inline: auto`. `560px` lives in the property above rather than inline, because it is the number a consumer is most likely to want per article.

### The image is slot content, so the component owns no image

`Figure` renders its default slot and nothing else for the image: the author writes `<Figure><img … /></Figure>`, and every image attribute — `src`, `alt`, `srcset`, `loading`, `decoding`, `width`, `height` — stays on that tag. The alternative, the component rendering the `<img>` from `src` and `alt` props, was rejected because it forces every image attribute through a prop surface the component does not otherwise need: a consumer wanting a lazy, responsive, intrinsically sized image would have to wait for the component to grow those props, or drop the component. Handing the tag back to the author keeps the component a wrapper, and keeps `astro check` and the editor working on the `<img>` itself.

Two consequences follow, and both are part of the contract rather than accidents:

- **The decorative-image fallback moves to the author.** The component never sees the image, so it cannot default a missing `alt` to `alt=""` or add `aria-hidden`. A meaningful image takes a descriptive `alt`; a decorative one takes `alt=""` in the author's markup. The docs page teaches the pattern instead of demonstrating component behaviour, and the specs no longer promise a fallback.
- **The component cannot style the image either.** Astro scopes a component's styles to the elements it renders, and slot content is rendered by the parent, so a rule in `Figure.astro` would not match the author's `<img>`; `:global()` would, and is banned here. `Figure` therefore sizes the figure and the caption only. The library reset's `img { display: block; max-width: 100% }` still caps the image at the figure's width, so it cannot overflow the figure — but it is not stretched to fill it. That is consistent with the point of the change: the image is the author's markup.

### `Figure` forwards `<figure>` attributes; the image's attributes never travel through it

The component types its props off `HTMLAttributes<'figure'>` and spreads the rest onto the `<figure>`, merging a consumer `class`; it takes no image props at all. So `loading`, `width` and `alt` are written on the `<img>` in the slot and are type-checked there, while an attribute meant for the figure — `id`, `aria-labelledby` — reaches the figure. `data-ui-size` is destructured out of the forwarded attributes, so a consumer cannot duplicate or contradict it.

### The demos use `placehold.co` instead of a committed asset

The docs site has no `public/` directory, and the `Figure` demos need a real image at a URL. Rather than committing an illustration and maintaining it, the demos point at `https://placehold.co/` URLs, which also makes each example's code exactly what a reader would write. The trade-off is that the docs demos need the network; the component itself loads nothing, so a consumer offline still gets a working component — only these docs images would fail to load.

### The caption is a prop, not a slot

`caption` is plain text. A slot would let authors put links in a caption but would also make the component's content model ambiguous — the slot is already the image — and MDX authors overwhelmingly write one short line. Passing the text through as an attribute also guarantees the caption cannot inject markup: `<figcaption>` holds exactly the escaped text. The limitation is recorded as a non-goal rather than discovered later.

## Risks / Trade-offs

- **Duplicated palette pairing** → `TextHighlight` hard-codes its own eight hue/step pairs (a 25% tint fill, `-l-60` / `-d-20` text, yellow `-d-30`), separate from `Button`'s pairing. If the palette or the pairing is retuned, this component moves on its own; the requirement pins the steps explicitly, so a drift is a spec violation rather than a silent difference.
- **No theming hook on `TextHighlight`** → a consumer who wants a different highlight color must use `color`, their own class, or a palette token override. Documented as the component's contract; adding a hook later is additive but would change the page's "declares no custom properties" statement.
- **The component cannot enforce `alt`** → a decorative image without `alt=""`, or a meaningful image with no text, is now possible and the library cannot detect it. Mitigated by the Figure page documenting the pattern, and by `astro check` rejecting image props on the component, which pushes authors to the `<img>` tag where the attribute belongs.
- **`@media`-free `560px` cap in a narrow `Container`** → `max-inline-size` only caps, so the medium figure shrinks with its container rather than overflowing; verified in the docs page inside the Starlight content column.
- **The docs demos depend on `placehold.co`** → if the host is unreachable, the Figure page's demos show broken images. The component is unaffected, and the page shows the URLs in its code blocks, so a reader can substitute their own.

## Invariants

- **Upheld:** every property the two components declare is `--nf-` prefixed and named with the component's full name (`--nf-figure-*`); colors come only from the palette through `light-dark()`; space comes from `--nf-spacing-*`; the only rounded corner, if any is added, comes from `--nf-border-radius-*`. Styles are scoped to each component's own markup, no selector reaches outside it, no layer or stylesheet is added, and both components are reachable through the existing `./components/*` export without touching `package.json`.
- **Bent:** `component-build`'s convention that a value-selecting prop must be expressed through component-scoped properties. `TextHighlight` sets its two color declarations per hue instead. No `library-styles` invariant requires the property indirection — the spec's naming rule is satisfied trivially when no property exists — so this is a documented convention exception, not a spec breach.

## Migration Plan

None required. Both components are new files in an already-published directory, so no consumer call site, import or stylesheet changes; the change ships as a minor release.
