# Tasks

## 1. Button selects its element from `href`

- [x] 1.1 In `packages/ui/src/components/Button.astro`, replace `interface Props extends HTMLAttributes<"button">` with the two-member union from design decision 1 — `ButtonProps extends HTMLAttributes<"button">` with `href?: undefined`, `LinkProps extends HTMLAttributes<"a">` with `href: string`, both carrying `color?: ColorPalette` — keep the relative `../types/components` import, and destructure `href`, `color`, `class: className` and `"data-ui-color": _controlled` into `...attrs`. Verify `grep -nE "HTMLAttributes<|href" packages/ui/src/components/Button.astro` shows both `"button"` and `"a"` and the destructured `href`, and that `pnpm --filter docs check` reports no error on the component.
- [x] 1.2 Replace the single `<button>` element with the two branches from design decision 3, branching on `href === undefined`, each spreading `{...attrs}` first, each carrying `data-ui-color={color}` and `class:list={["nf-button", className]}`, the anchor branch rendering `href={href}`, and both rendering `<slot />`. If `astro check` rejects spreading the union rest type, apply the type assertion from design decision 3 at the use site instead of changing the markup. Verify in `pnpm dev` that the Button page's existing demos still render `<button>` elements carrying no `type`, and that a scratch `<Button href="/components/button/">Read</Button>` renders `<a href="/components/button/" class="nf-button …">`.
- [x] 1.3 Remove `type` from the component entirely: no `type` in the frontmatter destructure and none in either markup branch, so a consumer's `type` reaches the element only through `{...attrs}`. Verify in a scratch `.astro` page that `<Button>Save</Button>` renders no `type` attribute, `<Button type="button">Save</Button>` renders `type="button"`, and a `<Button>` inside a `<form>` submits while the `type="button"` one does not.
- [x] 1.4 Prove the type surface in a scratch `.astro` file under `docs/src/`, running `pnpm --filter docs check` once per case: it SHALL accept `<Button href="/x" target="_blank" rel="noreferrer">`, `<Button href="">`, `<Button disabled form="f">` and `<Button color="green">`, and it SHALL reject `<Button href="/x" disabled>`, `<Button href="/x" form="f">` and `<Button as="a" href="/x">`. Delete the scratch file afterwards and verify `pnpm --filter docs check` passes again.

## 2. The link form renders exactly like the button

- [x] 2.1 Add `text-decoration: none` to the `.nf-button` rule in `Button.astro`, as an ordinary declaration inside the existing rule (after its `--nf-*` block, not as a new selector and with no `a`-named selector). Verify the component-build greps return nothing: `grep -nE "oklch\(|lab\(|hsl\(|rgb\(|color-mix\(|#[0-9a-fA-F]{3}|:global|transition: *all|--nf-color-|!important" packages/ui/src/components/Button.astro`.
- [x] 2.2 Verify the anchor's states by hand in `pnpm dev`, with a link and a button of the same `color` side by side: both rest identically with no underline, hover and press move identically, `:focus-visible` draws the same inset outline, and the link has no visited color after being visited and returned to. Repeat in light and dark.
- [x] 2.3 Run `pnpm format` and `pnpm lint`; verify both exit zero, `Button.astro` stays tab-indented, and its `--nf-*` declarations still come before its ordinary properties.
- [x] 2.4 Discovered during 2.2: `typography.css` sizes `button` (and `p`) with `font-size: var(--nf-typography-font-size-base)` but never sizes `a`, so the link form inherited `16px` while the button computed `16.7727px` from the fluid scale. Declare `font-size: var(--nf-typography-font-size-base)` on `.nf-button` so both forms pin the same type size, with no change to any existing button. Verify in a browser that the link and button compute the same `font-size` in both schemes.

## 3. The Button page documents the link form

- [x] 3.1 In `docs/src/content/docs/components/button.mdx`, drop the `type` row from the `Props` table and add a `href` row (`string`, not required, no default). Replace the pass-through line with one that names both elements — every other `<button>` attribute when no `href` is given, every other `<a>` attribute when it is — and, after that line, state in one sentence that the component sets no `type` of its own, so `type="button"` is what stops a button submitting its form. Verify the rendered page shows a two-row table with no `type` and the pass-through line directly after it.
- [x] 3.2 Add a `Link` section to the same page between `States` and `Props`, holding one `.astro` code block with a `<Button href="/…">` and the same markup rendered live inside a `<div class="not-content demo">`, linking to a real route on the docs site. Verify on the running site that the demo renders as an anchor looking exactly like the buttons above it in both schemes, that it carries no underline, and that clicking it reaches a page rather than a 404.
- [x] 3.3 Update the page's opening sentence, which says the component is built on the native `<button>` element, so it names the link form as well, in one sentence and without explaining the implementation. Verify by reading the rendered intro.

## 4. The skills keep the worked example honest

- [x] 4.1 Update `.agents/skills/component-build/SKILL.md`: step 2's snippet drops `type = 'button'` and shows the `href` union as the worked example, step 3's markup snippet shows the two element branches, and the guidance gains the rule that a component does not own a native attribute default. Verify by reading each changed step against the finished `Button.astro` — every line of both snippets matches the file.
- [x] 4.2 Update `.agents/skills/component-doc/SKILL.md`: the props-table example drops its `type` row, both "a native attribute whose default the component sets (`type` on `Button`)" examples become `href` on `NavLogo`, and the fixed section order gains `Link` with when a page carries it. Verify the file no longer names `type` as a `Button` prop and that its section order matches the documentation-site delta.

## 5. Integration verification

- [x] 5.1 Run `pnpm build`; verify it exits zero and the built Button page shows the link demo rendered as a styled anchor.
- [x] 5.2 Run `pnpm --filter docs check`; verify it exits zero with no type error, and that a deliberately wrong `<Button href="/x" disabled>` added to a docs `.astro` file fails it (then remove that line).
- [x] 5.3 Run `pnpm pack:check`; verify the listed files are still only `src/components`, `src/layouts`, `src/types`, `src/styles`, `package.json`, `README.md` and `LICENSE`, with no new entry.
- [x] 5.4 Run `pnpm lint` and `pnpm format:check`; verify both exit zero.
- [x] 5.5 On the running docs site, verify the whole contract end to end: a plain `<a>` and a plain `<button>` beside a `Button` of each form are unaffected by the component's styles; the two forms are identical in every state and in both schemes; a bare `<Button>` in a form submits while `type="button"` stops it; and `disabled` draws its treatment only on the button form.

## Workflow follow-up

- Archive the change after review; the archive summary flags that dropping the implicit `type="button"` and narrowing the props type warrant a major version bump.
- Sync the deltas into `openspec/specs/library-styles/spec.md` and `openspec/specs/documentation-site/spec.md` at archive time.
