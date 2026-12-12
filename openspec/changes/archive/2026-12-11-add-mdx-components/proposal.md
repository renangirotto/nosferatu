# Proposal

## Why

Content written as MDX — a blog article, a long-form docs page — is where readers most often need two things the library does not offer: a highlighted phrase tinted with the project's palette, and an image with a caption, sized to the reading column. Today an author either drops raw `<strong>` and `<figure>` markup (which gets none of the palette, of `light-dark()` or of the caption treatment) or hand-writes a class per article, so the same two patterns drift in every project.

## What Changes

- Add the component **`TextHighlight`** at `astro-nosferatu/components/TextHighlight.astro`: a `<strong>` carrying its slot, with an optional `color` prop taking any palette hue. It paints the phrase with a palette background and a palette text color, both through `light-dark()`, and exposes **no component-scoped custom properties** — it is deliberately a wrapper with no theming hook of its own.
- Add the component **`Figure`** at `astro-nosferatu/components/Figure.astro`: a `<figure>` wrapper holding its default slot — the image the author writes — followed by an optional `caption` (plain text) rendered as a `<figcaption>`, and a `size` prop with two values, the default full width and `medium`, capped at `560px`. The component renders no `<img>` and takes no `src` or `alt`, so every image attribute — `src`, `alt`, `srcset`, `loading`, `width`, `height` — stays on the author's own tag, where it belongs. The caption is small, muted grey, italic and centred under the image, and its size, color and the medium cap are exposed as `--nf-figure-*` properties.
- Both components are published automatically by the existing `./components/*` export mapping: no `package.json` change, no new dependency, no stylesheet, no token and no layer.
- Add a documentation page for each under `docs/src/content/docs/components/`: a live demo of every `color` value for `TextHighlight`, and of both sizes, with a caption and without one, for `Figure`. Each page offers the docs site's dark/light switch, and the `Figure` demos load their images from `https://placehold.co/`, so no asset is committed.

The change is **purely additive**: both components are new names in an already-published directory, so no existing consumer sees a changed file and no call site changes. It is a minor release.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `library-styles`: the specified behaviour of the shipped components grows by two — `TextHighlight` and `Figure` — covering their props, rendered markup, palette resolution, size handling, caption styling and, for `Figure`, the contract that the image and its attributes belong to the author.
- `documentation-site`: two new component pages are required — `TextHighlight` and `Figure` — each with live demos, an import line, a props table, the theming statement each one warrants, and the site's dark/light switch.

## Non-goals

- No image element and no image props: `Figure` never renders, sizes or validates the `<img>`, takes no `src` or `alt`, and adds no fallback `alt`, so a decorative image is the author's own `alt=""`.
- No rich caption content: `caption` is plain text, so links or emphasis inside it are not supported.
- No variants beyond the palette hue on `TextHighlight` — no underline, marker, weight or padding options — and no custom properties on it at all.
- No change to any existing component, token, stylesheet, layer, export mapping, dependency or published file set.
- No MDX-specific integration: no remark/rehype plugin, no auto-import, no per-project configuration. Both components are ordinary Astro components that MDX can import like any other.

## Impact

- New files: `packages/ui/src/components/TextHighlight.astro`, `packages/ui/src/components/Figure.astro`.
- New docs files: `docs/src/content/docs/components/text-highlight.mdx` and `docs/src/content/docs/components/figure.mdx`; the Figure page's images come from `https://placehold.co/`, so no asset is added to the repository.
- No change to `packages/ui/package.json`, `src/styles/`, `src/html/`, `src/layouts/`, `src/types/` or the docs site's configuration; the sidebar autogenerates the two new pages.
