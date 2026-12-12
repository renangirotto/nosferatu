# Spec Delta

## ADDED Requirements

### Requirement: TextHighlight content API

The library SHALL export a component `TextHighlight` at `astro-nosferatu/components/TextHighlight.astro` that renders a `<strong>` element carrying the class `nf-text-highlight` and its default slot. It SHALL accept an optional `color` prop typed with the shared `ColorPalette` type, exposed on that element as `data-ui-color` when given and omitted when not. It SHALL forward every other native `<strong>` attribute and merge a consumer `class`.

#### Scenario: The rendered element is a strong

- **WHEN** a consumer renders `<TextHighlight>a phrase</TextHighlight>` in an `.astro` or `.mdx` file
- **THEN** the output is a single `<strong class="nf-text-highlight">` holding the text, with no `data-ui-color` attribute and no wrapper element

#### Scenario: The slot is the phrase

- **WHEN** a consumer passes text, an inline element or several children as the slot
- **THEN** they render inside the `<strong>` in the order written, and the slot is optional

#### Scenario: A color is exposed on the element

- **WHEN** a consumer renders `<TextHighlight color="green">a phrase</TextHighlight>` and one with no `color`
- **THEN** the first carries `data-ui-color="green"` and the second carries no `data-ui-color` attribute

#### Scenario: Native attributes and class pass through

- **WHEN** a consumer renders `<TextHighlight id="note" class="my-highlight" aria-label="note">a phrase</TextHighlight>`
- **THEN** the `<strong>` carries `id="note"` and `aria-label="note"`, and its class list contains both `nf-text-highlight` and `my-highlight`

#### Scenario: An invalid color is a type error

- **WHEN** a consumer writes `<TextHighlight color="teal">a phrase</TextHighlight>` in an `.astro` file and runs `astro check` over that project (`pnpm --filter docs check` in this repository)
- **THEN** the check fails, reporting that `"teal"` is not assignable to the `color` prop

#### Scenario: The color attribute cannot be overridden from outside

- **WHEN** a consumer renders `<TextHighlight data-ui-color="teal">a phrase</TextHighlight>`
- **THEN** the `<strong>` carries no `data-ui-color` attribute and renders in the default grey, the consumer's value being dropped

### Requirement: TextHighlight color resolution

`TextHighlight` SHALL paint its phrase through `light-dark()` with no component-scoped custom property of its own. Each `data-ui-color` value SHALL set `background-color` from `--nf-<hue>-l-40-25` / `-d-50-25` and `color` from `--nf-<hue>-l-60` / `-d-20`, except yellow's dark text at `--nf-yellow-d-30`. An uncolored instance SHALL match `color="grey"`: `--nf-grey-l-40-25` / `-d-50-25` behind `--nf-grey-l-70` / `-d-30`.

#### Scenario: Light appearance

- **WHEN** the page resolves to a light color scheme and a `<TextHighlight color="purple">` is inspected
- **THEN** its computed background equals the value of `--nf-purple-l-40-25` and its computed color equals the value of `--nf-purple-l-60`

#### Scenario: Dark appearance

- **WHEN** the page resolves to a dark color scheme and the same element is inspected
- **THEN** its computed background equals `--nf-purple-d-50-25` and its computed color equals `--nf-purple-d-20`

#### Scenario: Default and explicit grey match

- **WHEN** a `<TextHighlight>` with no `color` and a `<TextHighlight color="grey">` are rendered side by side in each color scheme
- **THEN** their computed background and color are identical, and only the presence of the attribute differs

#### Scenario: No custom properties are declared

- **WHEN** the component's source and a rendered instance are searched for a `--nf-text-highlight-*` property
- **THEN** nothing is declared, because the component exposes no theming property; a consumer re-colors it through `color`, their own `class`, or the palette tokens

#### Scenario: An extra emphasis keeps its weight

- **WHEN** a `<TextHighlight>` is rendered inside paragraph text
- **THEN** it renders bolder than the surrounding text, taking the `<strong>` element's weight rather than having one forced on it

#### Scenario: No style leakage

- **WHEN** a page renders a `TextHighlight` next to a plain `<strong>` element, including one carrying `data-ui-color="green"`
- **THEN** the plain `<strong>` receives none of the component's background or text color

### Requirement: TextHighlight inline box

`TextHighlight` SHALL render as an inline block whose `padding-inline` comes from `--nf-spacing-base-low-4` (2px), so the tint frames the glyphs instead of hugging the text box.

#### Scenario: The tint covers the phrase

- **WHEN** a `<TextHighlight>` is rendered inside paragraph text
- **THEN** it is an inline block whose tint extends `2px` past its first and last glyph, on the same line as the surrounding text

### Requirement: Figure content API

The library SHALL export a component `Figure` at `astro-nosferatu/components/Figure.astro` that renders a `<figure>` carrying the class `nf-figure` and its default slot, followed, when a `caption` prop is given, by a `<figcaption>` with the class `nf-figure-caption`. It SHALL forward native `<figure>` attributes and merge a consumer `class`, SHALL NOT take `src` or `alt`, and SHALL NOT render an image, so the image is the slot's content and every image attribute stays on the author's own tag.

#### Scenario: The figure renders its slot

- **WHEN** a consumer renders `<Figure><img src="/photo.jpg" alt="A bat in flight" /></Figure>` in an `.astro` or `.mdx` file
- **THEN** the output contains `figure.nf-figure` whose only child is the author's `<img>`, with no `<figcaption>`, and the component adds no class or attribute to that image

#### Scenario: Image attributes stay on the image

- **WHEN** a consumer writes `<Figure><img src="/photo.jpg" alt="A bat" loading="lazy" decoding="async" width="1200" height="600" /></Figure>`
- **THEN** the rendered `<img>` carries every one of those attributes unchanged, because the component neither sets nor filters image attributes

#### Scenario: A caption renders under the slot

- **WHEN** a consumer renders the same figure with `caption="A bat in flight"`
- **THEN** a `<figcaption class="nf-figure-caption">` holding that text renders as the figure's last child, after the image

#### Scenario: The caption is plain text

- **WHEN** a consumer passes `caption="A <b>bat</b>"` and inspects the `<figcaption>`
- **THEN** the text renders literally, with no child element and no link or emphasis parsed out of it

#### Scenario: No image props are accepted

- **WHEN** a consumer writes `<Figure src="/photo.jpg" alt="A bat" />` in an `.astro` file and runs `astro check` over that project (`pnpm --filter docs check` in this repository)
- **THEN** the check fails, because `src` and `alt` are not props of `Figure`

#### Scenario: Figure attributes and class pass through

- **WHEN** a consumer renders `<Figure id="fig-1" class="my-figure" aria-labelledby="caption-1">…</Figure>`
- **THEN** the `<figure>` carries `id="fig-1"` and `aria-labelledby="caption-1"`, and its class list contains both `nf-figure` and `my-figure`

#### Scenario: The slot is optional

- **WHEN** a consumer renders `<Figure caption="A bat" />` with no children
- **THEN** the figure renders with the caption and no image element, and the build reports no missing prop

### Requirement: Figure sizes and caption appearance

`Figure` SHALL take an optional `size` prop, `full` (the default) or `medium`, rendered as `data-ui-size`. A full figure SHALL fill its container at 100% with no maximum, and a medium one SHALL be capped at `--nf-figure-medium-max-inline-size` (`560px`) and centred. The caption SHALL render below the slot, centred and italic, at `--nf-figure-caption-font-size` (`0.875rem`) in `--nf-figure-caption-color`, a muted grey. The component SHALL set no property on the slotted image.

#### Scenario: The default size fills the container

- **WHEN** a `Figure` is rendered with no `size` inside a `720px`-wide article
- **THEN** the figure is `720px` wide, carries `data-ui-size="full"`, and no `max-inline-size` caps it

#### Scenario: The medium size is capped and centred

- **WHEN** the same figure passes `size="medium"`
- **THEN** it carries `data-ui-size="medium"`, is at most `560px` wide, and is centred in the available space

#### Scenario: The caption is smaller, grey and centred

- **WHEN** a reader looks at a figure with a caption in both color schemes
- **THEN** the caption is `0.875rem`, italic and centred under the image, sits one spacing step below the slot, and its color equals `--nf-grey-l-60` in light and `--nf-grey-d-40` in dark

#### Scenario: The image keeps its own sizing

- **WHEN** a figure holds a slotted `<img>` and the rendered document is inspected
- **THEN** the image carries no class added by the component, its width comes from its own attributes and the library reset's `max-width: 100%`, and the component contributes no declaration to it

#### Scenario: Re-tuning one figure

- **WHEN** a consumer sets `--nf-figure-medium-max-inline-size: 400px`, `--nf-figure-caption-font-size` and `--nf-figure-caption-color` in unlayered CSS on a figure
- **THEN** that figure's medium cap and caption follow the consumer's values and no other figure changes

#### Scenario: An invalid size is a type error

- **WHEN** a consumer writes `<Figure size="large">…</Figure>` in an `.astro` file and runs `astro check`
- **THEN** the check fails, reporting that `"large"` is not assignable to the `size` prop

#### Scenario: Every value comes from a token or a component property

- **WHEN** the component's styles are searched for a literal color, a literal `margin`, `padding` or `gap` value, or a `--nf-color-*` token
- **THEN** nothing matches: the caption's color comes from the palette through `light-dark()`, its size and the medium cap come from `--nf-figure-*` properties, and its block space comes from `--nf-spacing-*`
