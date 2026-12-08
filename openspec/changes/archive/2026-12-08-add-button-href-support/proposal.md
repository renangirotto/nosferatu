# Proposal

## Why

`Button` only ever renders a `<button>`, so a navigation action that should look like the library's button has no supported spelling: a consumer either hand-rolls an `<a>` and copies the button's styles, or wraps an `<a>` around a `<button>`, which nests interactive content and is invalid HTML. `Button` also owns a native `type` attribute with a `'button'` default and lists `type` as one of its own props, duplicating `HTMLAttributes<'button'>` and hiding that the element is a plain native button.

## What Changes

- `Button` gains an optional `href` prop. When it is passed, the component renders an `<a href>` instead of a `<button>`; when it is omitted, everything renders exactly as it does today. Both forms carry `nf-button`, the `data-ui-color` contract, and the same raised geometry, colors and interaction states.
- **BREAKING** `Button`'s props become a discriminated union on `href`: the button form accepts `<button>` attributes (`disabled`, `type`, `form`, `name`, …), the link form accepts `<a>` attributes (`href`, `target`, `rel`, `download`, …) and requires `href`. The two sets do not mix — `<Button href="/x" disabled>` is a type error in `astro check`, not a silently ignored attribute.
- **BREAKING** `Button` no longer renders a `type` attribute of its own. `type` is a native `<button>` attribute, forwarded only when the consumer passes it, so a bare `<Button>` inside a `<form>` now behaves as a native button and submits. The props table on the Button page loses its `type` row.
- The link form renders with no link decoration of its own: no underline, and the browser's unvisited/visited link colors never replace the component's label color, so a link looks exactly like the button of the same `color`.
- The Button documentation page gains a `href` props row and a `Link` section with a live anchor demo, and its pass-through line names both elements. The `documentation-site` spec's example of "a native attribute whose default the component sets" moves from `type` on `Button` to `href` on `NavLogo`, because `Button` no longer sets one.
- The hand-written `component-build` and `component-doc` skills lose their `type`-on-`Button` snippets and carry the new worked example.

Consumer-visible: yes, and breaking in two ways. Any consumer relying on `<Button>` never submitting a form loses that guarantee and must write `type="button"` explicitly; the props type narrows, so a nonsensical `href` plus `disabled` combination that compiled before now fails `astro check`. No class name, custom property, token, stylesheet or export changes, and the button form's markup is otherwise byte-identical to today. Both points warrant a major version bump.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `library-styles`: "Button color API" starts from whichever element the component renders (`<button>` or `<a>`), and its default-color scenario no longer expects `type="button"`. New requirement "Button element selection" owns the `href` union, the per-element attribute sets and the type-level rejection of mixed usage.
- `library-styles`: "Button appearance and interaction states" extends the specified appearance to the link form — same geometry, colors, raise and states, plus no underline and a visited link that keeps the component's label color.
- `documentation-site`: "Component pages follow one structure" replaces a stale example (`type` on `Button`), admits a `Link` section for a component that renders more than one element, and requires the pass-through line to name every element when there is more than one.
- `component-authoring-skills`: "component-doc covers documenting a component" gains `Link` in its fixed section order, the per-element pass-through line, and the rule that a native attribute the component only forwards is not listed as one of its own props.

## Impact

- `packages/ui/src/components/Button.astro` — union `Props`, conditional root element, `text-decoration: none` on the shared class.
- `docs/src/content/docs/components/button.mdx` — `Props` table (`href` in, `type` out), a `Link` section with a live demo, and the pass-through line.
- `.agents/skills/component-build/SKILL.md` and `.agents/skills/component-doc/SKILL.md` — the worked example and the props-table snippet mention `type` on `Button`; both go.
- No `package.json`, token, stylesheet, type module or published-file change.

## Non-goals

- An `as` or `variant` prop, or a polymorphic component type. `href` is the only thing that selects the element.
- Emulating `disabled` on a link (an `aria-disabled` + `tabindex="-1"` treatment, a `.nf-button` disabled modifier). An anchor cannot be disabled; a consumer who needs that renders a `<button>`.
- Forcing `role="button"` on the link. It is a link, and it should be announced as one.
- `target="_blank"` rel hardening, `download` handling, or any router/`astro:prefetch` integration.
- Changing the color API, the three `--nf-button-*` color properties, the other `--nf-button-*` properties, the geometry or the states.
- A second custom-property set for the link form, or a `data-ui-*` attribute announcing the element.
- Restoring the `type="button"` safety net behind a different name.
