# library-styles Specification

## Purpose

Defines the global stylesheets the library exports, how their tokens are named, how they sit in the cascade relative to consumer CSS, and how components consume them.

## Requirements

### Requirement: Stylesheet exports

The library SHALL export the stylesheets `tokens.css`, `spacings.css`, `borders.css`, `shadows.css`, `generic.css`, `reset.css`, `typography.css` and `index.css`, and the palette as the folder `colors/`, holding `colors/index.css`, `colors/colors-dark.css` and `colors/colors-light.css`. Each SHALL be importable on its own, and `index.css` SHALL include all of them.

`tokens.css` SHALL be the library's single entry point for tokens and SHALL declare no custom property of its own: it SHALL be exactly the aggregate of the token stylesheets — the palette, the shadows, the spacing scale and the border radii — so that a consumer who imports it gets every token the library publishes except the typographic ones, which `typography.css` owns because it also owns the element rules that use them, and the general-purpose layout values, which `generic.css` owns. A consumer who wants one group on its own SHALL still be able to import that file directly instead.

The library SHALL NOT publish a stylesheet at `styles/colors.css`. `typography.css` SHALL be the only library stylesheet other than `reset.css` that applies rules to a consumer's own elements, and it SHALL set text size, font family and font weight only: the library still sets no line-height, margin or color on headings, paragraphs, lists, links or code, and sets a family and a weight on `body` alone, never on an individual element.

#### Scenario: Import everything

- **WHEN** a consumer imports `astro-nosferatu/styles/index.css`
- **THEN** the tokens — palette, shadows, spacing and border radii alike — and `--nf-container-small-size`, together with the reset and the typography styles are all applied

`generic.css` SHALL declare the general-purpose layout values the library publishes on `:root`, and nothing else: no selector other than `:root` and no layer. It SHALL declare `--nf-container-small-size` with the value `856px`, a container width meant for reuse by any layout or component that needs a narrow, readable measure.

#### Scenario: Import generic only

- **WHEN** a consumer imports only `astro-nosferatu/styles/generic.css`
- **THEN** `--nf-container-small-size` computes to `856px` on `:root`, no palette, shadow, spacing, border-radius or typographic property is defined, and no element selectors are applied

#### Scenario: The container size is overridable

- **WHEN** a consumer imports `index.css` and sets `--nf-container-small-size: 720px` on `:root` in unlayered CSS
- **THEN** every value the library derives from it, such as the `BlogArticle` measure, uses `720px`

#### Scenario: Import tokens only

- **WHEN** a consumer imports only `astro-nosferatu/styles/tokens.css`
- **THEN** the palette, shadow, spacing and border-radius custom properties are all defined, no `--nf-container-*`, `--nf-typography-*`, `--nf-font-family*` or `--nf-font-weight` property is defined, and no element selectors from the reset are applied

#### Scenario: Tokens define nothing themselves

- **WHEN** `tokens.css` is read
- **THEN** it contains only `@import` rules for `colors/index.css`, `shadows.css`, `spacings.css` and `borders.css`, and declares no custom property and no selector of its own

#### Scenario: Import colors only

- **WHEN** a consumer imports only `astro-nosferatu/styles/colors/index.css`
- **THEN** the `--nf-*` palette custom properties are defined, for both scales, and no element selectors are applied

#### Scenario: The old flat palette path is gone

- **WHEN** a consumer imports `astro-nosferatu/styles/colors.css`
- **THEN** module resolution fails, because no such file is published and no re-export shim stands in for it

#### Scenario: Import shadows only

- **WHEN** a consumer imports only `astro-nosferatu/styles/shadows.css`
- **THEN** the `--nf-shadow-*` custom properties are defined and no element selectors are applied

#### Scenario: Import spacing only

- **WHEN** a consumer imports only `astro-nosferatu/styles/spacings.css`
- **THEN** the `--nf-spacing-*` custom properties are defined, no palette, shadow, border-radius or typographic property is defined, and no element selectors are applied

#### Scenario: Import borders only

- **WHEN** a consumer imports only `astro-nosferatu/styles/borders.css`
- **THEN** the `--nf-border-radius-*` custom properties are defined, no palette, shadow, spacing or typographic property is defined, and no element selectors are applied

#### Scenario: Import typography only

- **WHEN** a consumer imports only `astro-nosferatu/styles/typography.css`
- **THEN** the `--nf-typography-*` custom properties are defined, the three `--nf-font-family*` properties and `--nf-font-weight` are defined, `h1`, `h2`, `h3` and `p` are sized by the fluid scale, and `body` carries the general font family and weight, without needing `tokens.css`, the palette, `shadows.css`, `spacings.css`, `borders.css` or `reset.css` to be loaded
- **AND** no color, spacing, radius or shadow custom property is defined, and no element gains a color, line-height or margin

#### Scenario: No base stylesheet is published

- **WHEN** the published package is inspected, or a consumer imports `astro-nosferatu/styles/base.css`
- **THEN** no such file exists and the import fails, and nothing in the library sets a `body` color, a global focus outline, or a `::selection` treatment

#### Scenario: Opting out of typography

- **WHEN** a consumer wants the library's tokens and reset but not its text sizing or its fonts, and imports `tokens.css` and `reset.css` individually instead of `index.css`
- **THEN** headings and paragraphs render at the browser's own sizes in the browser's own font, and no `--nf-typography-*`, `--nf-font-family*` or `--nf-font-weight` property is defined

#### Scenario: Keeping the fonts without the scale

- **WHEN** a consumer imports `index.css` and sets `--nf-typography-font-size-h1`, `-h2`, `-h3` and `-p` to constants in unlayered CSS
- **THEN** the page keeps the library's font families and weight and loses only the fluid sizing, because family and size are separate properties

### Requirement: Token naming

Every CSS custom property defined by the library SHALL use the `--nf-` prefix.

#### Scenario: No unprefixed custom properties

- **WHEN** the library's stylesheets and component styles are searched for custom property declarations
- **THEN** every declared custom property name starts with `--nf-`

### Requirement: Spacing scale

The library SHALL publish its spacing scale as the stylesheet `spacings.css`, which SHALL declare on `:root` exactly ten custom properties, named around a `16px` base and written as absolute `px` values: `--nf-spacing-none` (`0px`), `--nf-spacing-base-low-4` (`2px`), `--nf-spacing-base-low-3` (`4px`), `--nf-spacing-base-low-2` (`8px`), `--nf-spacing-base-low-1` (`12px`), `--nf-spacing-base` (`16px`), `--nf-spacing-base-up-1` (`20px`), `--nf-spacing-base-up-2` (`24px`), `--nf-spacing-base-up-3` (`28px`) and `--nf-spacing-base-up-4` (`32px`). The scale SHALL be ordered from `none` through the `low` steps to the base and on through the `up` steps, so the file reads as one ascending ramp.

These SHALL be the library's only tokens for space between and inside elements, and SHALL be the tokens its own components use for `margin`, `padding`, `gap` and equivalent properties. They SHALL NOT be used for border widths, shadow offsets, translation distances or type metrics, which are not spacing. The library SHALL publish no other spacing token: no `--nf-space-*` property SHALL exist.

#### Scenario: The scale is defined

- **WHEN** a consumer imports `astro-nosferatu/styles/spacings.css` and inspects the computed `:root` properties
- **THEN** all ten `--nf-spacing-*` properties are defined with the values above, no other custom property is defined by that file, and no element selector is applied

#### Scenario: The scale does not follow the root font size

- **WHEN** a consumer sets `html { font-size: 20px }` and renders a `Button`
- **THEN** its padding is still `8px` by `16px`, because the spacing tokens are absolute `px` rather than `rem`

#### Scenario: Retune one step

- **WHEN** a consumer sets `--nf-spacing-base: 20px` on `:root` in unlayered CSS
- **THEN** every library component that pads with `--nf-spacing-base` picks up `20px`, with no selector rewritten and no specificity raised

#### Scenario: The old spacing tokens are gone

- **WHEN** the library's stylesheets are searched for `--nf-space-`
- **THEN** nothing matches, and a consumer's `padding: var(--nf-space-4)` resolves to nothing unless they define the property themselves

### Requirement: Border radius scale

The library SHALL publish its border tokens as the stylesheet `borders.css`, which SHALL declare on `:root` exactly three custom properties, written as absolute `px` values: `--nf-border-radius-base-low-1` (`4px`), `--nf-border-radius-base` (`8px`) and `--nf-border-radius-base-up-1` (`12px`). `borders.css` SHALL define no other token — no border width, no border style and no border color — so a component that draws a border states the width itself and takes the color from the palette.

Every corner the library rounds SHALL come from this scale. The library SHALL publish no other radius token: no `--nf-radius-*` property SHALL exist, and no token SHALL stand for a fully rounded, pill-shaped corner.

#### Scenario: The scale is defined

- **WHEN** a consumer imports `astro-nosferatu/styles/borders.css` and inspects the computed `:root` properties
- **THEN** exactly the three `--nf-border-radius-*` properties are defined with the values above, no border-width, border-style or border-color property is defined, and no element selector is applied

#### Scenario: Components round their corners from the scale

- **WHEN** a `Button`, a `Callout` and an `Accordion` are inspected
- **THEN** each computes an `8px` corner radius, and setting `--nf-border-radius-base: 0px` on `:root` in unlayered CSS squares all three

#### Scenario: The old radius tokens are gone

- **WHEN** the library's stylesheets are searched for `--nf-radius-`
- **THEN** nothing matches, and no replacement exists for the former `--nf-radius-full`

### Requirement: Cascade layer order

When loaded through `index.css`, the tokens, reset and typography styles SHALL be placed in the cascade layers `nosferatu.tokens`, `nosferatu.reset` and `nosferatu.typography`, declared in that order, so later layers win over earlier ones and any unlayered consumer CSS wins over all of them. `nosferatu.typography` SHALL be the last library layer, so the type scale wins over the reset where the two touch the same property.

`nosferatu.tokens` SHALL be the only layer holding custom properties: the palette, the shadows, the spacing scale and the border radii all arrive in it through the layered import of `tokens.css`, and the general-purpose layout values arrive in it through a second import of `generic.css` into the same layer. No `nosferatu.colors`, `nosferatu.shadows` or `nosferatu.base` layer SHALL be declared. None of the token stylesheets — `tokens.css`, `colors/index.css`, `colors/colors-dark.css`, `colors/colors-light.css`, `shadows.css`, `spacings.css`, `borders.css` or `generic.css` — SHALL introduce or name a layer of its own: they inherit `nosferatu.tokens` from that one import, and a consumer importing any of them directly gets unlayered tokens.

#### Scenario: Typography is the last library layer

- **WHEN** a rule in `nosferatu.typography` and a rule in any earlier library layer style the same element property
- **THEN** the `nosferatu.typography` value applies

#### Scenario: The reset wins over tokens, colors and shadows

- **WHEN** a rule in `nosferatu.reset` and a rule in `nosferatu.tokens` — which is where the tokens, the colors and the shadows now all sit — style the same element property
- **THEN** the `nosferatu.reset` value applies

#### Scenario: Consumer CSS wins without extra specificity

- **WHEN** a consumer writes an unlayered rule `h1 { color: red; }` after importing `index.css`
- **THEN** `h1` elements are red, regardless of any library rule

#### Scenario: Consumer type-size override wins without extra specificity

- **WHEN** a consumer writes an unlayered rule `h1 { font-size: 2rem; }` after importing `index.css`
- **THEN** `h1` elements are `2rem`, because the library's rule sits in a layer and the consumer's does not

#### Scenario: Consumer token override wins regardless of order

- **WHEN** a consumer sets `--nf-red-l-80`, `--nf-spacing-base` or `--nf-border-radius-base` on `:root` in unlayered CSS loaded before `index.css`
- **THEN** the consumer's value applies in every case

#### Scenario: Consumer shadow override wins regardless of order

- **WHEN** a consumer sets `--nf-shadow-red-l-80` on `:root` in unlayered CSS loaded before `index.css`
- **THEN** the consumer's value applies, even though the shadows now arrive inside `nosferatu.tokens`

#### Scenario: Consumer typography override wins regardless of order

- **WHEN** a consumer sets `--nf-typography-font-size-h1-max` on `:root` in unlayered CSS loaded before `index.css`
- **THEN** the consumer's value applies

#### Scenario: The container size sits in the tokens layer

- **WHEN** a consumer imports `index.css` and inspects where `--nf-container-small-size` is declared
- **THEN** it is declared inside `nosferatu.tokens`, and an unlayered `:root { --nf-container-small-size: … }` loaded before or after `index.css` wins

#### Scenario: No base layer is declared

- **WHEN** the `@layer` statement in `index.css` is read
- **THEN** it names exactly `nosferatu.tokens, nosferatu.reset, nosferatu.typography`, with no `nosferatu.colors`, `nosferatu.shadows` or `nosferatu.base`

#### Scenario: Layering alongside the library's tokens

- **WHEN** a consumer wants their token overrides inside the library's layer order rather than unlayered
- **THEN** `@layer nosferatu.tokens { … }` is the one layer to target for the palette, the shadows, the spacing and the radii alike, and a rule written into the former `nosferatu.colors` or `nosferatu.shadows` creates a new consumer layer after the library's instead of joining one of its own

#### Scenario: No token stylesheet declares a layer

- **WHEN** `tokens.css`, `colors/index.css`, `colors/colors-dark.css`, `colors/colors-light.css`, `shadows.css`, `spacings.css`, `borders.css` and `generic.css` are searched for `@layer`
- **THEN** none of them contains one, and a consumer importing any of them directly gets unlayered tokens

#### Scenario: The palette folder declares no layer

- **WHEN** `colors/index.css`, `colors/colors-dark.css` and `colors/colors-light.css` are searched for `@layer`
- **THEN** none of them contains one, and a consumer importing a scale file directly gets unlayered palette tokens

#### Scenario: Typography declares no layer of its own

- **WHEN** `typography.css` is searched for `@layer`
- **THEN** it contains none, so a consumer importing it directly gets unlayered rules and it takes `nosferatu.typography` only from the layered import in `index.css`

### Requirement: Fluid type scale

`typography.css` SHALL size `h1`, `h2`, `h3` and `p` with a font size that interpolates linearly with the viewport's inline size between a minimum and a maximum, so text grows smoothly as the viewport widens. The two bounds SHALL be real limits: at and below `--nf-typography-viewport-min` each element SHALL render at its minimum, and at and above `--nf-typography-viewport-max` at its maximum, holding there however much further the viewport goes. The interpolation SHALL be driven by the viewport's progress between `--nf-typography-viewport-min` (`560px`) and `--nf-typography-viewport-max` (`1088px`), exposed as `--nf-typography-viewport-progress`. Each sized element SHALL have its own pair of bounds and a resolved size, all declared on `:root`: `--nf-typography-font-size-h1-min` (`3rem`) and `-h1-max` (`3.5rem`), `-h2-min` (`2.5rem`) and `-h2-max` (`3rem`), `-h3-min` (`2rem`) and `-h3-max` (`2.5rem`), `-p-min` (`1rem`) and `-p-max` (`1.125rem`), each pair resolving into `--nf-typography-font-size-h1`, `-h2`, `-h3` and `-p`, which the element rules read. Declaring every property on `:root` SHALL be what makes the scale themeable: a consumer retunes it by overriding a property in unlayered CSS, without rewriting a selector or raising specificity.

`typography.css` SHALL size no other element. In particular it SHALL NOT set a `font-size` on `a`, so a link renders at the size of whatever contains it, and it SHALL NOT size `h4`, `h5` or `h6`, which keep the browser's own sizes.

#### Scenario: Text grows with the viewport

- **WHEN** a reader widens a page that imports `index.css` from `560px` to `1088px`
- **THEN** the `h1` grows smoothly from `3rem` to `3.5rem`, the `h2` from `2.5rem` to `3rem`, the `h3` from `2rem` to `2.5rem` and `p` from `1rem` to `1.125rem`, with no step changes at a breakpoint

#### Scenario: The scale holds at its bounds

- **WHEN** the viewport is narrower than `560px`, or wider than `1088px`
- **THEN** each sized element holds at its minimum, or at its maximum, instead of continuing to shrink or grow — at `500px` and at `320px` the `h1` renders at `3rem` and `p` at `1rem`, and at `2560px` and at `3840px` the `h1` renders at `3.5rem` and `p` at `1.125rem`
- **AND** the library achieves this without wrapping the progress value in any bounding function, because `progress()` clamps its own result to the range `0` to `1`

#### Scenario: A consumer can opt one element out of the scale

- **WHEN** a consumer sets a resolved property such as `--nf-typography-font-size-p` to a constant in unlayered CSS
- **THEN** that element renders at the constant at every viewport width, inside the `560px`–`1088px` range as well as outside it, while the other three elements keep scaling

#### Scenario: Retune one element

- **WHEN** a consumer sets `--nf-typography-font-size-h1-max: 5rem` on `:root` in unlayered CSS
- **THEN** `h1` interpolates up to `5rem` at the wide bound, and `h2`, `h3` and `p` are unchanged

#### Scenario: Retune the viewport bounds

- **WHEN** a consumer sets `--nf-typography-viewport-min` and `--nf-typography-viewport-max` on `:root` in unlayered CSS
- **THEN** every sized element reaches its minimum and maximum at the consumer's two widths instead of `560px` and `1088px`

#### Scenario: Replace one element's size outright

- **WHEN** a consumer sets `--nf-typography-font-size-h2: 2rem` on `:root` in unlayered CSS
- **THEN** `h2` renders at a fixed `2rem` at every viewport width, because the resolved size is itself a custom property

#### Scenario: A link inherits its context

- **WHEN** a page renders `<h1>Read <a href="/x">this</a></h1>` and a link inside a paragraph
- **THEN** the link inside the heading renders at the `h1` size and the link inside the paragraph at the paragraph size, because `typography.css` sets no `font-size` on `a`

#### Scenario: Minor headings are left alone

- **WHEN** a page renders `h4`, `h5` and `h6` after importing `index.css`
- **THEN** each renders at the browser's own size for that element, and no `--nf-typography-font-size-h4` property exists

#### Scenario: Only the size changes

- **WHEN** a sized `h1` and `p` are inspected after importing only `typography.css`
- **THEN** their color, line-height and margins are the browser's own, their size comes from the scale, and their family and weight are inherited from `body`, which is the single element the stylesheet gives a font to

### Requirement: Type scale degrades to browser defaults

The fluid type scale depends on the CSS `progress()` function, which is not yet widely supported. `typography.css` SHALL apply its element rules only where `progress()` is supported, so that in a browser without it headings and paragraphs render at the browser's own sizes rather than collapsing to an inherited size. The `--nf-typography-*` custom properties MAY still be declared in such a browser, and no second type scale SHALL be maintained as a fallback.

#### Scenario: Unsupported browser keeps its own sizes

- **WHEN** a page importing `index.css` is opened in a browser that does not support `progress()`
- **THEN** `h1`, `h2`, `h3` and `p` render at that browser's default sizes, with the visible heading hierarchy intact and no heading rendered at body size

#### Scenario: Supported browser gets the scale

- **WHEN** the same page is opened in a browser that supports `progress()`
- **THEN** the fluid scale applies

#### Scenario: No duplicate scale to keep in sync

- **WHEN** `typography.css` is read
- **THEN** it expresses each element's size once, and contains no parallel `clamp()`-based or breakpoint-based ladder guarded by the inverse condition

### Requirement: Base font families are named, never loaded

The library SHALL name three base font families and one default weight as `:root` custom properties declared in `typography.css`: `--nf-font-family` for the page's general text, `--nf-font-family-blog-post` for article prose, `--nf-font-family-code-blog-post` for code, and `--nf-font-weight`, whose value SHALL be `400`. Each family property SHALL hold a complete font stack whose first entry is the variable-font family name published by the matching Fontsource package, followed by the static family name, followed by the system stack the library used before: `Outfit Variable`, `Outfit` then the system sans stack for `--nf-font-family`; `Jost Variable`, `Jost` then the same system sans stack for `--nf-font-family-blog-post`; `Geist Mono Variable`, `Geist Mono` then the system monospace stack for `--nf-font-family-code-blog-post`.

The library's stylesheets SHALL NOT load these fonts. No library stylesheet SHALL publish a font file, declare an `@font-face` rule, or request anything from a font host. Obtaining the font files is the consumer's choice: when the consumer loads a matching family — by installing the Fontsource package, by declaring the family to Astro's font configuration, by their own `@font-face`, or because the family is installed locally — text renders in it, and when they do not, every stack falls through to the system font it ends with, with no network request, no layout shift and no error.

The library's layouts MAY hand these same families to the consumer's Astro font configuration, so that a consumer who declares them there gets the fonts without importing a package or writing a rule. That request SHALL be made only for a family the consumer declared, and SHALL leave the stylesheet contract above intact: the properties remain executable defaults with no font file of the library's own, and the `@font-face` rules a configured page receives are produced by the consumer's Astro build from the fonts it resolved.

#### Scenario: The article stack names Jost

- **WHEN** the library's `typography.css` is inspected
- **THEN** `--nf-font-family-blog-post` begins with `Jost Variable`, then `Jost`, followed by the system sans stack, and no longer names Plus Jakarta Sans

#### Scenario: Fonts opted in

- **WHEN** a consuming Astro project imports `astro-nosferatu/styles/index.css` and also imports `@fontsource-variable/outfit`, `@fontsource-variable/jost` and `@fontsource-variable/geist-mono`
- **THEN** page text renders in Outfit, `BlogArticle` prose in Jost and `BlogArticle` code in Geist Mono

#### Scenario: Fonts opted in through the Astro font configuration

- **WHEN** a consuming Astro project imports `astro-nosferatu/styles/index.css`, declares the three families to Astro's font configuration against the library's three property names, and builds a page from `BlogArticle`
- **THEN** page text renders in Outfit, the article's prose in Jost and its code in Geist Mono, and the page's own stylesheets declare no `@font-face`

#### Scenario: Fonts not opted in

- **WHEN** a consuming Astro project imports `astro-nosferatu/styles/index.css` and neither installs a Fontsource package nor declares a family to Astro's font configuration
- **THEN** the page renders in the system sans font and code in the system monospace font, exactly as before this change
- **AND** the browser's network panel shows no request for a font file originating from the library

#### Scenario: Either Fontsource flavour works

- **WHEN** a consumer installs the static `@fontsource/outfit` instead of `@fontsource-variable/outfit`
- **THEN** the page still renders in Outfit, because the stack names the static family after the variable one

#### Scenario: A consumer substitutes their own font

- **WHEN** a consumer sets `--nf-font-family` on `:root` in unlayered CSS to a family they load themselves
- **THEN** every element that takes the general font renders in it, without overriding a single element rule

#### Scenario: No font file is published

- **WHEN** the published tarball is inspected, or the library's stylesheets are searched for `@font-face` or a font-host URL
- **THEN** no `.woff`, `.woff2`, `.ttf` or `.otf` file is present, no library stylesheet contains an `@font-face` rule, and no font-host hostname appears

### Requirement: Components are self-styled through tokens

Each component SHALL carry its own scoped styles, and those styles SHALL take every value that has a library token from that token: colors from the palette, shadow offsets from `shadows.css`, space from the spacing scale and corner radii from the border-radius scale. A component SHALL NOT write a literal color, a literal margin, padding or gap, or a literal corner radius.

A value with no library token — a type size, a font weight, a line height, a border width, a transition duration, a travel distance — SHALL either be written inline or be held in a component-scoped `--nf-<component name>-*` property, and SHALL be held in such a property whenever it appears more than once in the component or is meant to be retunable from outside. Font family SHALL come from `--nf-font-family`, published by `typography.css`, so that a consumer's substitution reaches the components too.

Components SHALL NOT style elements outside their own markup, with one exception: a `ReadingProgress` given a `target` SHALL declare, only while `animation-timeline` is supported, a view timeline on the element whose `id` equals `target` and `timeline-scope` for that timeline on `:root`. It SHALL set no other property on either element, and the timeline name SHALL be `--nf-reading-progress-<target>`.

#### Scenario: Re-theme by overriding a token

- **WHEN** a consumer imports `astro-nosferatu/styles/colors/index.css` and sets a palette token a `Button` uses for its background (for example `--nf-purple-l-40`) to a different value on `:root`
- **THEN** a rendered `Button` uses the new value

#### Scenario: No literal spacing, radius or color in a component

- **WHEN** the components' scoped styles are searched for a literal color, a literal length on a `margin`, `padding` or `gap` property, or a literal `border-radius`
- **THEN** nothing matches, because each of those values comes from a `--nf-*` token

#### Scenario: A component follows the consumer's font

- **WHEN** a consumer sets `--nf-font-family` on `:root` in unlayered CSS
- **THEN** a rendered `Button`'s label is set in that family, with no second property to change

#### Scenario: No style leakage

- **WHEN** a page renders a `Button` next to a plain `<button>` element
- **THEN** the plain `<button>` is not affected by the component's styles

#### Scenario: Attribute selectors stay inside the component

- **WHEN** a page renders a plain `<button data-ui-color="green">` next to a `Button`
- **THEN** the plain button receives none of the component's colors or raised styling

#### Scenario: The reading-progress exception stays narrow

- **WHEN** a page renders `<ReadingProgress target="article-body" />` and the element `id="article-body"` and `:root` are inspected in devtools
- **THEN** the only declarations the library adds to them are a view timeline named `--nf-reading-progress-article-body` on the element and `timeline-scope: --nf-reading-progress-article-body` on `:root`, and a page rendering `<ReadingProgress />` with no `target` adds nothing outside the bar

### Requirement: Component class and property naming

Every class a component renders SHALL be `nf-` prefixed, with the root class `nf-<component name>` and every other part `nf-<component name>-<part>`, using plain hyphens — the library SHALL NOT use BEM `__` element or `--` modifier separators. Every component-scoped custom property SHALL be named `--nf-<component name>-<role>`, spelling the component's full name rather than an abbreviation. Within any rule in a component's styles, custom property declarations SHALL come before the rule's ordinary declarations.

#### Scenario: Callout's parts

- **WHEN** a rendered `Callout` is inspected
- **THEN** its element carries `nf-callout`, its title `nf-callout-title`, its icon box `nf-callout-icon` and its body `nf-callout-body`, and no class contains `__` or `--`

#### Scenario: Properties spell the component out

- **WHEN** a consumer looks for the properties that theme `Button` and `Callout`
- **THEN** they are `--nf-button-*` and `--nf-callout-*`, and no `--nf-btn-*` or `--nf-cal-*` property exists

### Requirement: Shared prop types

Prop types used by more than one component SHALL live in `src/types/`, exported by name, and components SHALL reference them instead of restating them. The palette hues a `color` prop accepts SHALL be the exported type `ColorPalette`. A navigation link, `{ text: string; href: string; icon?: IconComponent; current?: boolean }`, SHALL be the exported type `NavItem`, shared by `NavItemsDesktop` and `NavItemsMobile`. Published component source SHALL import those modules by relative path, never through a path alias: a consuming project does not have the library's alias configured, and an unresolved type import degrades the prop to `any`, which silently removes the prop's type checking on the consumer's side.

#### Scenario: One definition of the palette hues

- **WHEN** `Button`'s and `Callout`'s `color` props are inspected
- **THEN** both are typed `ColorPalette`, imported from the library's shared types, and neither restates the list of hues

#### Scenario: One definition of a navigation item

- **WHEN** `NavItemsDesktop`'s and `NavItemsMobile`'s `items` props are inspected
- **THEN** both are typed `NavItem[]`, imported from the library's shared types

#### Scenario: Invalid color is still a type error in a consuming project

- **WHEN** a consuming Astro project whose TypeScript configuration has no alias for the library's internals writes `<Callout title="x" color="teal" />` in an `.astro` file and runs `astro check`
- **THEN** the check fails, reporting that `"teal"` is not assignable to the `color` prop

### Requirement: Button element selection

`Button` SHALL render an `<a>` when its optional `href` prop is passed, and a `<button>` when it is omitted. Both elements SHALL carry the class `nf-button` and the same `color` contract. Props SHALL be typed per rendered element: the button form accepts `<button>` attributes, the link form requires `href` and accepts `<a>` attributes, and an attribute belonging only to the other element SHALL fail `astro check`.

#### Scenario: No href renders the button element

- **WHEN** a consumer renders `<Button color="red" class="my-cta">Delete</Button>`
- **THEN** the rendered element is a `<button>` whose class list contains both `nf-button` and `my-cta`, carrying `data-ui-color="red"` and no `href` attribute

#### Scenario: An href renders the anchor element

- **WHEN** a consumer renders `<Button href="/articles" class="my-link">Read</Button>`
- **THEN** the rendered element is `<a href="/articles">` whose class list contains both `nf-button` and `my-link`, and it holds the label as its text

#### Scenario: The link form keeps the color contract

- **WHEN** a consumer renders `<Button href="/" color="green">Home</Button>` and `<Button href="/">Home</Button>` side by side
- **THEN** the first anchor carries `data-ui-color="green"` and the second carries no `data-ui-color` attribute, and the second renders in the grey palette exactly as an uncolored `<Button>` does

#### Scenario: A consumer cannot set the color attribute on a link

- **WHEN** a consumer renders `<Button href="/" data-ui-color="teal">Home</Button>`
- **THEN** the anchor carries no `data-ui-color` and renders grey, the consumer's value being dropped exactly as on the button form

#### Scenario: Anchor attributes pass through the link form

- **WHEN** a consumer renders `<Button href="/x" target="_blank" rel="noreferrer">X</Button>`
- **THEN** the anchor carries `href="/x"`, `target="_blank"` and `rel="noreferrer"`

#### Scenario: Button-only attributes pass through the button form

- **WHEN** a consumer renders `<Button disabled form="checkout" name="pay" value="1">Pay</Button>`
- **THEN** the button carries `disabled`, `form="checkout"`, `name="pay"` and `value="1"`

#### Scenario: Mixing the two attribute sets is a type error

- **WHEN** a consumer writes `<Button href="/x" disabled>X</Button>` or `<Button href="/x" form="f">X</Button>` in an `.astro` file and runs `astro check` over that project (`pnpm --filter docs check` in this repository)
- **THEN** the check fails, because `disabled` and `form` are `<button>` attributes and the element being rendered is an anchor

#### Scenario: A defined href selects the link form

- **WHEN** a consumer renders `<Button href="">Home</Button>`
- **THEN** the rendered element is an `<a href="">`, an empty `href` being a link to the current page rather than a reason to render a button

#### Scenario: No prop other than href selects the element

- **WHEN** a consumer writes `<Button as="a" href="/x">X</Button>` in an `.astro` file and runs `astro check`
- **THEN** the check fails, because neither `as` nor `variant` is a prop of `Button`

### Requirement: Button forwards its native attributes untouched

`Button` SHALL set no `type` attribute of its own. A `type` SHALL reach the rendered element only when the consumer passes it, unchanged, so a `<Button>` with no `type` inside a form behaves as the native element's default and submits. The component SHALL NOT destructure, default or drop any native attribute it does not own.

#### Scenario: A bare button carries no type

- **WHEN** a consumer renders `<Button>Save</Button>`
- **THEN** the rendered `<button>` carries `nf-button` and no `type` attribute

#### Scenario: A button inside a form submits by default

- **WHEN** a consumer renders `<form><Button>Save</Button></form>` and a reader activates the button
- **THEN** the form submits, because the component no longer forces `type="button"`

#### Scenario: A consumer type passes through

- **WHEN** a consumer renders `<Button type="button">Save</Button>` and `<Button type="submit">Send</Button>`
- **THEN** the first button carries `type="button"` and does not submit its form, and the second carries `type="submit"` and does

#### Scenario: The link form sets no type either

- **WHEN** a consumer renders `<Button href="/x">X</Button>`
- **THEN** the anchor carries no `type` attribute

### Requirement: Button color API

`Button` SHALL accept an optional `color` prop whose value is one of the palette hues `blue`, `cyan`, `green`, `grey`, `orange`, `pink`, `purple`, `red` or `yellow`. When `color` is passed, `Button` SHALL expose it on the element it renders — a `<button>`, or an `<a>` when `href` is passed — as the attribute `data-ui-color`. When `color` is omitted, that element SHALL carry no `data-ui-color` attribute and SHALL render in the grey palette, looking identical to `color="grey"`. `Button` SHALL NOT accept a `variant` prop. Every other native attribute of the rendered element SHALL continue to pass through to it, and a consumer `class` SHALL be merged with the component's own classes.

#### Scenario: Default color

- **WHEN** a consumer renders `<Button>Button</Button>` with no `color`
- **THEN** the rendered element is `<button class="nf-button …">` with no `data-ui-color` attribute and no `type` attribute, and it is filled with the grey palette

#### Scenario: Explicit color

- **WHEN** a consumer renders `<Button color="green">Button</Button>`
- **THEN** the rendered element carries `data-ui-color="green"` and its background, text and shadow use green palette values

#### Scenario: A grey button

- **WHEN** a consumer renders `<Button color="grey">Button</Button>`
- **THEN** the rendered element carries `data-ui-color="grey"` and renders as a neutral grey button with the same raised shape, padding and interaction states as every other color

#### Scenario: Explicit grey matches the default

- **WHEN** a `<Button>` with no `color` and a `<Button color="grey">` are rendered side by side in each color scheme
- **THEN** their computed background, text color and shadow color are identical; only the presence of the attribute differs

#### Scenario: Invalid color is a type error

- **WHEN** a consumer writes `<Button color="teal">Button</Button>` in an `.astro` file and runs `astro check` over that project (`pnpm --filter docs check` in this repository)
- **THEN** the check fails, reporting that `"teal"` is not assignable to the `color` prop
- **AND** the same usage inside an `.mdx` page is not reported, because `astro check` type-checks `.astro` files only

#### Scenario: Native attributes still pass through

- **WHEN** a consumer renders `<Button color="red" disabled aria-label="Delete" class="my-cta">Delete</Button>`
- **THEN** the rendered `<button>` is disabled, carries `aria-label="Delete"`, and its class list contains both `nf-button` and `my-cta`

#### Scenario: The color attribute cannot be overridden from outside

- **WHEN** a consumer renders `<Button data-ui-color="teal">Button</Button>`
- **THEN** the rendered element carries no `data-ui-color` attribute, the consumer's value is dropped, and the button keeps its default grey coloring
- **AND** `<Button color="green" data-ui-color="teal">` carries `data-ui-color="green"` exactly once

### Requirement: Button color resolution

`Button`'s color SHALL be resolved through exactly three component-scoped custom properties: `--nf-button-color`, which supplies the background, `--nf-button-accent-color`, which supplies the text color and the focus outline color, and `--nf-button-shadow-color`, which supplies the box-shadow color alone. Each `data-ui-color` value SHALL set all three from the palette with `light-dark()`, using `--nf-<hue>-l-40` (light) and `--nf-<hue>-d-50` (dark) for `--nf-button-color`, `--nf-<hue>-l-80` (light) and `--nf-<hue>-d-90` (dark) for `--nf-button-accent-color`, and `--nf-<hue>-l-70` (light) and `--nf-<hue>-d-80` (dark) for `--nf-button-shadow-color`. Where a property is not defined for the element — no `data-ui-color` and no value inherited from an ancestor — every use of it SHALL fall back to the grey token of the same step in the same scheme (`--nf-grey-l-40`/`--nf-grey-d-50`, `--nf-grey-l-80`/`--nf-grey-d-90` and `--nf-grey-l-70`/`--nf-grey-d-80`). The shadow SHALL therefore be one step lighter than the text in both schemes: `l-70` against `l-80` in light, and `d-80` against `d-90` in dark. No other palette token SHALL be referenced for the button's own colors, and no semantic color token SHALL be introduced.

#### Scenario: Light appearance

- **WHEN** the page resolves to a light color scheme and a `Button` with `color="purple"` is inspected
- **THEN** its computed background equals the value of `--nf-purple-l-40`, its computed color equals the value of `--nf-purple-l-80`, and its box-shadow color equals `--nf-purple-l-70`, which is a visibly lighter purple than the text

#### Scenario: Dark appearance

- **WHEN** the page resolves to a dark color scheme and the same `Button` is inspected
- **THEN** its computed background equals `--nf-purple-d-50`, its color equals `--nf-purple-d-90`, and its box-shadow color equals `--nf-purple-d-80`, which is a visibly lighter purple than the text

#### Scenario: Default appearance

- **WHEN** a `Button` with no `color` is inspected in a light and then a dark color scheme
- **THEN** its background equals `--nf-grey-l-40` and its color `--nf-grey-l-80` and its box-shadow color `--nf-grey-l-70` in light, and `--nf-grey-d-50`, `--nf-grey-d-90` and `--nf-grey-d-80` respectively in dark

#### Scenario: The shadow is independent of the text

- **WHEN** a consumer sets only `--nf-button-shadow-color` through the `style` attribute of a `Button`
- **THEN** the shadow takes the consumer's color while the label and the focus outline keep the color their `--nf-button-accent-color` resolves to
- **AND** setting only `--nf-button-accent-color` changes the label and the outline while leaving the shadow where its own property puts it

#### Scenario: Re-theme one button by overriding the component properties

- **WHEN** a consumer sets `--nf-button-color`, `--nf-button-accent-color` and `--nf-button-shadow-color` in unlayered CSS on an ancestor of a `Button` that has no `color`
- **THEN** that button uses the consumer's three values and no button outside that ancestor changes

#### Scenario: Re-theme a colored button on the element

- **WHEN** a consumer sets the same three properties through the `style` attribute of a `Button` that has a `color`
- **THEN** that button uses the consumer's values, while the same properties set on an ancestor leave it in its `color` hue, because its `data-ui-color` rule declares them on the element

#### Scenario: Re-theme by overriding a palette token

- **WHEN** a consumer overrides `--nf-purple-l-40` on `:root` in unlayered CSS
- **THEN** every light-scheme `Button` with `color="purple"` picks up the new background
- **AND** overriding `--nf-grey-l-40` the same way changes every light-scheme `Button` with no `color` or with `color="grey"`

### Requirement: Button appearance and interaction states

`Button` SHALL render at `font-size: 1rem` and `font-weight: 600` with `padding-block: 8px`, `padding-inline: 16px`, `border-radius: 8px`, no border, and a `0px 4px 0px` box-shadow in `--nf-button-shadow-color`, giving a raised appearance. Its label weight SHALL match `Accordion`'s summary, so the two controls read as the same control in different elements. On hover, and whenever focus is within it, it SHALL translate down by `2px` and reduce the shadow to `0px 2px 0px`; while active it SHALL translate down by `4px` and reduce the shadow to `0px 0px 0px`, so the button appears pressed flat. The sum of the translation and the shadow depth SHALL stay constant across the states, so the button's bottom edge does not move. Every property that changes between these states SHALL animate over `0.15s` with an `ease-in-out` timing function, except when the user has requested reduced motion, in which case the states SHALL apply instantly. On `:focus-visible` the button SHALL additionally draw a `2px` solid outline in `--nf-button-accent-color` — the text color, not the shadow color — inset by its own width so that it reads as a border on the button rather than a ring around it. The button SHALL NOT apply the hover, focus or active movement while disabled.

The link form SHALL share that appearance and those states, and SHALL render without link styling of its own: no underline in any of the states above, and no change of color once the link has been visited, so a link looks like the button of the same `color`. The `:disabled` treatment SHALL apply only to the button form, an anchor having no disabled state.

#### Scenario: Resting state is raised

- **WHEN** a reader looks at a `Button` that is neither hovered, focused nor pressed
- **THEN** it shows no border and a 4px-deep solid shadow directly beneath it, in the hue of its text but one step lighter than the text under both the light and the dark scheme

#### Scenario: The label is semibold

- **WHEN** the computed `font-weight` of a `Button` is inspected
- **THEN** it is `600`, lighter than it was, and it equals the computed `font-weight` of an `Accordion`'s summary rendered beside it

#### Scenario: Hover sinks the button halfway

- **WHEN** the pointer hovers an enabled `Button`
- **THEN** it moves down 2px and its shadow shortens to 2px, so the button's bottom edge stays in place, and the movement is animated rather than instant

#### Scenario: Active presses the button flat

- **WHEN** the reader holds the pointer down on an enabled `Button`
- **THEN** it moves down 4px and its shadow disappears, so the button sits flush with where the shadow was

#### Scenario: Disabled button does not react

- **WHEN** the pointer hovers or presses a `Button` rendered with `disabled`
- **THEN** it neither moves nor changes its shadow, and it shows the disabled treatment

#### Scenario: Keyboard focus draws an inset outline

- **WHEN** a reader tabs to a `Button`
- **THEN** it takes the hover appearance — down 2px with a 2px shadow — and a 2px outline in its accent color, matching its label rather than its shadow, is drawn inside its edge, following its corner radius, without changing the button's size or position

#### Scenario: Pointer focus does not draw the outline

- **WHEN** a reader clicks a `Button` and the pointer leaves it while the button keeps focus
- **THEN** the button keeps the hover appearance but draws no outline, because the outline is bound to `:focus-visible`

#### Scenario: Reduced motion removes the animation

- **WHEN** the user has `prefers-reduced-motion: reduce` and hovers or presses a `Button`
- **THEN** the resting, hover and active appearances are unchanged and still give the same feedback, but each one is reached instantly with no animated transition

#### Scenario: A link looks like the button of its color

- **WHEN** a `<Button href="/articles">Read</Button>` and a `<Button>Read</Button>` are rendered side by side with the same `color` and the same action applied to each
- **THEN** both show the same geometry, label size and weight, background, text color, shadow and state appearance, and the link shows no underline

#### Scenario: A visited link keeps its label color

- **WHEN** a reader opens `<Button href="/articles" color="purple">Read</Button>` and then returns to the page rendering it
- **THEN** the anchor's label color, background and focus outline are the same purple as before the visit, with no visited-link color

#### Scenario: A link is never drawn as disabled

- **WHEN** a reader hovers or presses a `<Button href="/articles">Read</Button>`
- **THEN** the hover, press and focus states apply, because an anchor cannot be disabled and the component draws no disabled treatment for it

### Requirement: Callout content API

The library SHALL export a component `Callout` at `astro-nosferatu/components/Callout.astro` that presents a tinted panel of supporting content. It SHALL render a plain `<div>` — not a landmark element, so a consumer decides whether a given callout is one by passing `role` and a label. It SHALL accept a required `title` prop rendered as the panel's heading line, an optional `icon` prop holding a component that the callout renders before the title, an optional default slot holding the panel's body, and an optional `color` prop whose value is one of the palette hues `blue`, `cyan`, `green`, `grey`, `orange`, `pink`, `purple`, `red` or `yellow`. When `color` is passed it SHALL be exposed on the rendered element as `data-ui-color`; when it is omitted the element SHALL carry no `data-ui-color` attribute and SHALL render in the grey palette, looking identical to `color="grey"`. The `title` value SHALL NOT be forwarded to the element as the native `title` attribute, so it produces no browser tooltip. Every other native attribute of the rendered element SHALL pass through, and a consumer `class` SHALL be merged with the component's own classes.

#### Scenario: The rendered element is a div

- **WHEN** a rendered `Callout` is inspected
- **THEN** its root element is a `<div>` carrying `nf-callout`, with no implicit landmark role, and its title and body are both `<p>` elements

#### Scenario: Title only

- **WHEN** a consumer renders `<Callout title="What are harnesses?" />` with no children
- **THEN** the panel shows exactly that title, carries no `data-ui-color` attribute, renders in grey, and shows no separator rule, no empty body area and no extra space below the title

#### Scenario: Title and body

- **WHEN** a consumer renders `<Callout title="What are harnesses?">Harness is the infrastructure layer…</Callout>`
- **THEN** the panel shows the title, a full-width separator rule beneath it, and the body text below the rule

#### Scenario: A grey callout

- **WHEN** a consumer renders `<Callout title="Note" color="grey">Body</Callout>`
- **THEN** the panel carries `data-ui-color="grey"` and renders as a neutral grey panel with the same surface, rule, accent and shadow structure as every other color, identical in appearance to a `Callout` with no `color`

#### Scenario: Whitespace-only children are still a body

- **WHEN** a consumer renders a `Callout` whose children are present but render nothing visible
- **THEN** the body area and its rule are rendered, because the decision is made on whether the slot was supplied

#### Scenario: The icon prop takes any component

- **WHEN** a consumer passes an imported `.svg`, a third-party icon component or one of their own components as `icon`
- **THEN** the callout renders that component, with no props of its own, immediately before the title and on the same line, and the library neither requires nor bundles any icon set

#### Scenario: A non-component icon is a type error

- **WHEN** a consumer writes `<Callout title="x" icon="bell" />` in an `.astro` file and runs `astro check` over that project (`pnpm --filter docs check` in this repository)
- **THEN** the check fails, reporting that `string` is not assignable to the `icon` prop

#### Scenario: The icon is sized by its box

- **WHEN** a consumer passes an icon component that sizes itself in `em` units
- **THEN** it renders at `--nf-callout-icon-size` — `1.5rem`, 24px at the default root size — in the title's color, and setting `--nf-callout-icon-size` on an ancestor resizes it while the title keeps its own `1rem` size
- **AND** a component with a fixed size keeps that size, because the callout passes it no props

#### Scenario: No icon by default

- **WHEN** a consumer renders a `Callout` with no `icon`
- **THEN** no icon box is rendered and the title starts at the panel's inner edge, with no space reserved for an icon

#### Scenario: Title is not a tooltip

- **WHEN** a reader hovers the body of a `Callout` rendered with `title="Heads up"`
- **THEN** no browser tooltip appears, and the rendered element carries no `title` attribute

#### Scenario: Invalid color is a type error

- **WHEN** a consumer writes `<Callout title="x" color="teal" />` in an `.astro` file and runs `astro check` over that project (`pnpm --filter docs check` in this repository)
- **THEN** the check fails, reporting that `"teal"` is not assignable to the `color` prop

#### Scenario: The color attribute cannot be overridden from outside

- **WHEN** a consumer renders `<Callout title="x" data-ui-color="teal" />`
- **THEN** the rendered element carries no `data-ui-color` attribute, the consumer's value is dropped, and the panel keeps its default grey coloring

#### Scenario: Native attributes still pass through

- **WHEN** a consumer renders `<Callout title="x" id="intro" class="my-callout" aria-describedby="note">Body</Callout>`
- **THEN** the rendered element carries `id="intro"` and `aria-describedby="note"`, and its class list contains both the component's own class and `my-callout`

### Requirement: Callout color resolution

`Callout`'s color SHALL be resolved through exactly five component-scoped custom properties, each spelling the component's full name: `--nf-callout-surface-color` for its background, `--nf-callout-accent-color` for the title, the icon and the body text, `--nf-callout-rule-color` for the separator between title and body, `--nf-callout-shadow-color` for the color of its drop shadow, and `--nf-callout-shadow` for the complete drop-shadow value. Each `data-ui-color` value SHALL set the first four from the palette with `light-dark()`, using the 25%-opacity tier for the surface (`--nf-<hue>-l-40-25` light, `--nf-<hue>-d-50-25` dark), for the rule (`--nf-<hue>-l-80-25` light, `--nf-<hue>-d-30-25` dark) and for the shadow color (`--nf-<hue>-l-70-25` light, `--nf-<hue>-d-80-25` dark), and the opaque palette for the accent (`--nf-<hue>-l-80` light, `--nf-<hue>-d-30` dark). Where any of those four is not defined for the element — no `data-ui-color` and no value inherited from an ancestor — every use of it SHALL fall back to the grey token of the same step and tier. The shadow SHALL be translucent rather than opaque, so the page shows through it the way it shows through the surface, and SHALL read as a darker tint of the panel in each scheme. `--nf-callout-shadow` SHALL be composed once, for every hue and for the default, from `var(--nf-shadow-depth)` and the shadow color, so the depth comes from `shadows.css` and the color follows the scheme. No other palette token SHALL be referenced for the callout's own colors, and no semantic color token SHALL be introduced.

#### Scenario: Light appearance

- **WHEN** the page resolves to a light color scheme and a `Callout` with `color="purple"` is inspected
- **THEN** its computed background equals `--nf-purple-l-40-25`, its title, icon and body color equal `--nf-purple-l-80`, its rule color equals `--nf-purple-l-80-25`, and its shadow color equals `--nf-purple-l-70-25`

#### Scenario: Dark appearance

- **WHEN** the page resolves to a dark color scheme and the same `Callout` is inspected
- **THEN** its computed background equals `--nf-purple-d-50-25`, its title, icon and body color equal `--nf-purple-d-30`, its rule color equals `--nf-purple-d-30-25`, and its shadow color equals `--nf-purple-d-80-25`

#### Scenario: Shadow pairs with the surface step

- **WHEN** a `Callout`'s surface and shadow steps are compared in each scheme
- **THEN** a light panel's `l-40` surface is shadowed with `l-70`, and a dark panel's `d-50` surface is shadowed with `d-80`, both at 25% alpha

#### Scenario: Default appearance

- **WHEN** a `Callout` with no `color` and a body is inspected in a light and then a dark color scheme
- **THEN** its surface, accent, rule and shadow colors equal the `grey` tokens a `color="grey"` callout uses in that scheme

#### Scenario: The surface shows the page through it

- **WHEN** a `Callout` is placed over a colored background
- **THEN** that background remains visible through the panel's tint, because the surface color carries 25% alpha

#### Scenario: Text stays legible in both schemes

- **WHEN** a reader flips between light and dark on a page of callouts
- **THEN** the accent reads as a dark tint of the hue over the pale surface in light, and as a light tint of the hue over the darkened surface in dark

#### Scenario: Re-theme one callout by overriding the component properties

- **WHEN** a consumer sets `--nf-callout-surface-color` and `--nf-callout-accent-color` in unlayered CSS on an ancestor of a `Callout` that has no `color`
- **THEN** that callout uses the consumer's values and no callout outside that ancestor changes

#### Scenario: Re-theme a colored callout on the element

- **WHEN** a consumer sets the same properties through the `style` attribute of a `Callout` that has a `color`
- **THEN** that callout uses the consumer's values, while the same properties set on an ancestor leave it in its `color` hue, because its `data-ui-color` rule declares them on the element

#### Scenario: Re-theme by overriding a palette token

- **WHEN** a consumer overrides `--nf-red-l-40-25` on `:root` in unlayered CSS
- **THEN** every light-scheme `Callout` with `color="red"` picks up the new surface tint

#### Scenario: The shadow depth comes from shadows.css

- **WHEN** a consumer loads `colors/index.css`, `spacings.css` and `borders.css` individually — not `tokens.css`, which would bring the shadows with it — and renders a `Callout`
- **THEN** the panel renders with its surface, accent, rule, padding and corners intact but draws no drop shadow, because `--nf-shadow-depth` is undefined

#### Scenario: The shadow follows the scheme

- **WHEN** the same `Callout` is inspected in a light subtree and in a subtree pinned with `color-scheme: only dark`
- **THEN** its shadow is `0px 4px 0px` in each subtree's own 25%-opacity shadow color, not a single fixed color

#### Scenario: The shadow is translucent

- **WHEN** a `Callout` is placed so that its shadow falls over page content
- **THEN** that content stays visible through the shadow, because the shadow color carries 25% alpha

### Requirement: Callout appearance

`Callout` SHALL render as a panel with no border, an `8px` corner radius, `24px` of padding on all sides, and the `0px 4px 0px` drop shadow supplied by `--nf-callout-shadow`, giving it the same raised look as `Button`. Every piece of text it renders — title and body alike — SHALL use `font-size: 1rem` and `font-weight: 500`, and both SHALL be rendered as paragraphs: the title SHALL NOT be a heading element, so it does not enter the document outline, and the body SHALL carry no margin of its own beyond the spacing described below, whatever margin a `<p>` inherits from the page. When a body is present, it SHALL be separated from the title by a `1px` rule in `--nf-callout-rule-color` spanning the panel's content width, with `16px` of space between the title and the rule and between the rule and the body. The title row SHALL lay its icon and text out on one line with the icon vertically centred against the first line of the title and `8px` between them. The icon's box SHALL set `font-size` to the component-scoped `--nf-callout-icon-size`, `1.5rem` by default, so content sized in `em` renders at 24px against the `1rem` title; a consumer MAY override that property. `Callout` SHALL define no hover, focus, active or disabled behaviour and SHALL NOT animate.

#### Scenario: Resting appearance

- **WHEN** a reader looks at a `Callout`
- **THEN** it shows a tinted rounded panel with no border, a 4px-deep shadow directly beneath it in a translucent, darker tint of its own hue, and 24px of padding around its content

#### Scenario: One typographic size and weight

- **WHEN** the title and the body text of a `Callout` are inspected
- **THEN** both compute to `font-size: 16px` at the default root size and `font-weight: 500`

#### Scenario: Title is not a heading

- **WHEN** a page's heading outline is inspected
- **THEN** a `Callout`'s title does not appear in it

#### Scenario: Body-less callout has no leftover space

- **WHEN** a `Callout` with no children and one with children are compared
- **THEN** the body-less panel's height is exactly its padding plus its title line, with no rule and no trailing gap

#### Scenario: The panel's geometry is absolute

- **WHEN** a `Callout` is rendered on a page whose root font size is `20px`
- **THEN** its padding is still `24px`, its corner radius still `8px` and the space around its rule still `16px`, while its text scales with the root size
- **AND** overriding `--nf-spacing-base-up-2` on `:root` in unlayered CSS changes the panel's padding

#### Scenario: Callout does not react to the pointer

- **WHEN** a reader hovers, clicks or tabs through a `Callout`
- **THEN** its appearance does not change

### Requirement: Accordion content API

The library SHALL export a component `Accordion` at `astro-nosferatu/components/Accordion.astro` that discloses and hides a piece of content. It SHALL render a native `<details>` element containing a `<summary>` and, after it, a `<div>` holding the component's default slot. The `<summary>` SHALL hold, in order, the summary text in its own part and one icon box holding both disclosure icons. It SHALL accept a required `summary` prop, a `string`, rendered as the text of the `<summary>`, an optional default slot holding the disclosed content, and an optional `color` prop whose value is one of the palette hues `blue`, `cyan`, `green`, `grey`, `orange`, `pink`, `purple`, `red` or `yellow`.

It SHALL accept two optional props for its disclosure icon: `iconCollapsed`, shown while the panel is closed, and `iconExpanded`, shown while it is open. Each SHALL accept a component, rendered with no props the way `Callout` renders its `icon`. When they are omitted the accordion SHALL render Iconoir's `plus` while closed and Iconoir's `minus` while open, which the library supplies itself: the consumer SHALL NOT need to install anything for the defaults. Both icons SHALL be decorative, hidden from assistive technology, because the `<summary>` already exposes the expanded state.

When `color` is passed it SHALL be exposed on the rendered `<details>` as `data-ui-color`; when it is omitted the `<details>` SHALL carry no `data-ui-color` attribute and SHALL render in the grey palette, looking identical to `color="grey"`. The `summary` value SHALL NOT be forwarded to the element as a native attribute, and neither SHALL `iconCollapsed` or `iconExpanded`. Disclosure state and grouping SHALL remain the element's own: `Accordion` SHALL NOT declare props of its own for them, and the native `open` and `name` attributes SHALL pass through, as SHALL every other native attribute of `<details>`. A consumer `class` SHALL be merged with the component's own classes. The component SHALL ship no JavaScript, and the disclosure, including the icon swap, SHALL work with scripting disabled.

#### Scenario: The rendered markup is a details element

- **WHEN** a rendered `Accordion` with no `color` is inspected
- **THEN** its root is a `<details class="nf-accordion …">` with no `data-ui-color` attribute, whose first child is a `<summary class="nf-accordion-summary">` holding a `nf-accordion-label` part with the `summary` text followed by a `nf-accordion-icon` part, followed by a `<div class="nf-accordion-content">` holding the slot content, and the page loads no script for it

#### Scenario: Default icons

- **WHEN** a consumer renders `<Accordion summary="Details">Body</Accordion>` and opens it
- **THEN** the summary shows Iconoir's plus while closed and Iconoir's minus while open, and the consumer installed nothing beyond the library for either

#### Scenario: A name is not an icon

- **WHEN** a consumer writes `<Accordion summary="x" iconCollapsed="nav-arrow-down" />` in an `.astro` file and runs `astro check`
- **THEN** the check fails, reporting that a string is not assignable to `iconCollapsed`

#### Scenario: Icons replaced by component

- **WHEN** a consumer passes an imported SVG component or an `.astro` component as `iconCollapsed` and another as `iconExpanded`
- **THEN** each renders in place of the default for its state

#### Scenario: Icons are not announced

- **WHEN** a screen reader focuses the summary of an `Accordion`
- **THEN** it announces the summary text and the expanded or collapsed state, and nothing for the icons

#### Scenario: Closed by default

- **WHEN** a consumer renders `<Accordion summary="Details">Body</Accordion>`
- **THEN** only the summary is visible, and activating the summary with a click, with `Enter` or with `Space` reveals the body

#### Scenario: Starting open

- **WHEN** a consumer renders `<Accordion summary="Details" open>Body</Accordion>`
- **THEN** the body is visible at its full height on first paint, the summary shows the expanded icon, and the panel does not unfold from zero height on load

#### Scenario: Exclusive group through the native attribute

- **WHEN** a consumer renders three `Accordion`s that all carry `name="faq"`
- **THEN** opening one closes whichever was open, because the attribute reaches the `<details>` element, and the closing panel animates shut exactly as a user-closed one does

#### Scenario: Summary is not an attribute

- **WHEN** a reader hovers an `Accordion` rendered with `summary="Heads up"`
- **THEN** no browser tooltip appears, and the rendered `<details>` carries no `summary`, `iconCollapsed` or `iconExpanded` attribute

#### Scenario: A missing summary is a type error

- **WHEN** a consumer writes `<Accordion>Body</Accordion>` in an `.astro` file and runs `astro check` over that project (`pnpm --filter docs check` in this repository)
- **THEN** the check fails, reporting that `summary` is missing

#### Scenario: Invalid color is a type error

- **WHEN** a consumer writes `<Accordion summary="x" color="teal" />` in an `.astro` file and runs `astro check` over that project
- **THEN** the check fails, reporting that `"teal"` is not assignable to the `color` prop

#### Scenario: The color attribute cannot be overridden from outside

- **WHEN** a consumer renders `<Accordion summary="x" data-ui-color="teal" />`
- **THEN** the rendered element carries no `data-ui-color` attribute, the consumer's value is dropped, and the accordion keeps its default grey coloring

#### Scenario: Native attributes still pass through

- **WHEN** a consumer renders `<Accordion summary="x" id="faq-1" class="my-accordion" aria-describedby="note">Body</Accordion>`
- **THEN** the rendered `<details>` carries `id="faq-1"` and `aria-describedby="note"`, and its class list contains both `nf-accordion` and `my-accordion`

### Requirement: Accordion color resolution

`Accordion`'s color SHALL be resolved through exactly four component-scoped custom properties: `--nf-accordion-color`, which fills both the summary and the content panel, `--nf-accordion-accent-color`, which supplies the summary's text and disclosure icon, the content's text and the summary's focus outline, `--nf-accordion-shadow-color`, which supplies the color of the `<details>`' box-shadow alone, and `--nf-accordion-rule-color`, which supplies the rule under the summary of an open accordion alone. Each `data-ui-color` value SHALL set all four from the palette with `light-dark()`, using `--nf-<hue>-l-40` (light) and `--nf-<hue>-d-50` (dark) for `--nf-accordion-color`, `--nf-<hue>-l-80` (light) and `--nf-<hue>-d-90` (dark) for `--nf-accordion-accent-color`, `--nf-<hue>-l-70` (light) and `--nf-<hue>-d-80` (dark) for `--nf-accordion-shadow-color`, and the 25%-opacity tier `--nf-<hue>-l-60-25` (light) and `--nf-<hue>-d-70-25` (dark) for `--nf-accordion-rule-color`. Where a property is not defined for the element — no `data-ui-color` and no value inherited from an ancestor — every use of it SHALL fall back to the grey token of the same step and tier in the same scheme. The shadow SHALL therefore be one step lighter than the text in both schemes: `l-70` against `l-80` in light, and `d-80` against `d-90` in dark. No other palette token SHALL be referenced for the accordion's own colors, and no semantic color token SHALL be introduced.

#### Scenario: Light appearance

- **WHEN** the page resolves to a light color scheme and an open `Accordion` with `color="purple"` is inspected
- **THEN** the computed background of both its summary and its content equals the value of `--nf-purple-l-40`, their computed color equals the value of `--nf-purple-l-80`, the accordion's box-shadow color equals `--nf-purple-l-70`, which is a visibly lighter purple than the text, and the summary's bottom rule equals `--nf-purple-l-60-25`

#### Scenario: Dark appearance

- **WHEN** the page resolves to a dark color scheme and the same `Accordion` is inspected
- **THEN** both backgrounds equal `--nf-purple-d-50`, the text of the summary and of the content equals `--nf-purple-d-90`, the accordion's box-shadow color equals `--nf-purple-d-80`, and the summary's bottom rule equals `--nf-purple-d-70-25`

#### Scenario: Default appearance

- **WHEN** an open `Accordion` with no `color` is inspected in a light and then a dark color scheme
- **THEN** both backgrounds equal `--nf-grey-l-40`, the text `--nf-grey-l-80`, the box-shadow color `--nf-grey-l-70` and the rule `--nf-grey-l-60-25` in light, and `--nf-grey-d-50`, `--nf-grey-d-90`, `--nf-grey-d-80` and `--nf-grey-d-70-25` respectively in dark

#### Scenario: The shadow is independent of the text

- **WHEN** a consumer sets only `--nf-accordion-shadow-color` through the `style` attribute of an `Accordion`
- **THEN** the accordion's shadow takes the consumer's color while the summary text, the disclosure icon, the content text, the focus outline and the open rule keep their own colors

#### Scenario: Every hue is distinct

- **WHEN** one `Accordion` is rendered for each of the nine hues
- **THEN** each renders in its own hue with the identical shape, padding, depth and interaction behaviour

#### Scenario: Re-theme one accordion by overriding the component properties

- **WHEN** a consumer sets `--nf-accordion-color`, `--nf-accordion-accent-color`, `--nf-accordion-shadow-color` and `--nf-accordion-rule-color` on the `Accordion` element itself, through its `style` attribute
- **THEN** that accordion uses the consumer's four values, for its summary and its content alike, and no other accordion on the page changes

#### Scenario: An ancestor cannot supply the two properties

- **WHEN** a consumer sets the same four properties on an ancestor of an `Accordion` with no `color` and of one with `color="green"`
- **THEN** the uncolored accordion uses the consumer's values, and the green one keeps its hue, because the rule that matches its own `data-ui-color` declares all four properties on the element, and a declaration on the element always beats an inherited value
- **AND** the component's documentation tells consumers to set them on the element itself when the accordion has a `color`

#### Scenario: Re-theme by overriding a palette token

- **WHEN** a consumer overrides `--nf-purple-l-40` on `:root` in unlayered CSS
- **THEN** every light-scheme `Accordion` with `color="purple"` picks up the new fill

### Requirement: Accordion appearance, disclosure icon and interaction states

`Accordion`'s `<details>` SHALL carry the component's raised depth: an `8px` corner radius and a `0px 4px 0px` box-shadow in `--nf-accordion-shadow-color`. That shadow SHALL show whether the panel is closed or open, SHALL follow the panel's outline as it grows and shrinks, and SHALL NOT change between states.

`Accordion`'s summary SHALL carry `padding-block: 8px`, `padding-inline: 16px`, `border-radius: 8px`, a fill of `--nf-accordion-color`, text in `--nf-accordion-accent-color` at `font-weight: 600`, and no shadow of its own. It SHALL hide the browser's own disclosure marker in every engine and SHALL instead lay out its text and its icon box on one row, the text at the start and the icon box at the end, with at least `8px` between them. The icon box SHALL be one line of the summary text tall, with the icon vertically centred in it, and each icon SHALL be rendered at a `font-size` of the component-scoped `--nf-accordion-icon-size`, `1.5rem` by default, so an icon sized in `em` renders at 24px; a consumer MAY override that property. The icon SHALL take `--nf-accordion-accent-color`. While the `<details>` is closed only the collapsed icon SHALL be displayed, and while it is `[open]` only the expanded icon, switching at the moment the state changes. The summary SHALL show a pointer cursor.

While the `<details>` is `[open]`, the summary's end-start and end-end corners SHALL be square, and the summary SHALL draw a `2px` solid `border-block-end` in `--nf-accordion-rule-color`, separating it from the content. The summary's outer height SHALL be identical closed and open, so opening never shifts the summary text or anything outside the component. Where the open and close animation runs, closing SHALL keep the square corners and the rule until the panel has finished shrinking, then restore the rounded corners and hide the rule in one step; opening SHALL square the corners and show the rule immediately. Where the animation does not run, or the user has requested reduced motion, both SHALL switch the moment the state changes.

Only the summary SHALL move between states, and only while the `<details>` is closed: on hover, and whenever focus is within it, it SHALL translate down by `1px`; while `:active` it SHALL translate down by `4px`, covering the `<details>`' shadow so it reads as pressed. While the `<details>` is `[open]` the summary SHALL NOT translate on hover, focus or `:active`. On `:focus-visible` the summary SHALL additionally draw a `2px` solid outline in `--nf-accordion-accent-color` — the text color, not the shadow color — inset by its own width so it reads as a border on the summary rather than a ring around it.

The content `<div>` SHALL carry the same `padding-block: 8px` and `padding-inline: 16px`, the same fill and the same text color as the summary, and no shadow of its own. Every property that changes between the states SHALL animate over `0.15s` with an `ease-in-out` timing function, except when the user has requested reduced motion, in which case each state SHALL be reached instantly while still looking exactly as described.

#### Scenario: Resting state is raised

- **WHEN** a reader looks at a closed `Accordion` that is neither hovered nor focused
- **THEN** the summary shows no visible border and a 4px-deep solid shadow directly beneath it, in the hue of its text but one step lighter than the text under the dark scheme, and the content is not visible

#### Scenario: The summary is semibold

- **WHEN** the computed `font-weight` of an `Accordion`'s summary is inspected
- **THEN** it is `600`, and the content panel's text keeps whatever weight it inherits from the page

#### Scenario: Hover nudges the summary

- **WHEN** the pointer hovers the summary of a closed `Accordion`
- **THEN** the summary moves down 1px over a shadow that does not itself change, and the movement is animated rather than instant

#### Scenario: Press sinks the summary into the shadow

- **WHEN** a reader presses the summary of a closed `Accordion`
- **THEN** the summary moves down 4px, covering the shadow beneath it, and returns when released

#### Scenario: The shadow follows the panel

- **WHEN** a reader opens an `Accordion` and inspects it closed and open
- **THEN** the computed `box-shadow` is on the `<details>`, not the summary, it is `0px 4px 0px` in `--nf-accordion-shadow-color` in both states, and it sits under the summary while closed and under the content while open

#### Scenario: Open summary sits on its rule

- **WHEN** a reader opens an `Accordion`
- **THEN** the summary's bottom corners are square, a 2px rule in `--nf-accordion-rule-color` separates it from the content, and the summary does not move away from its resting position

#### Scenario: Closing keeps the panel joined until it is shut

- **WHEN** a reader closes an open `Accordion` in a browser that runs the open and close animation
- **THEN** while the panel shrinks the summary keeps its square bottom corners and its rule, so it never shows rounded corners above the still-visible content, and its corners round only once the panel is gone

#### Scenario: Open is unaffected by hover

- **WHEN** the pointer hovers or presses the summary of an already-open `Accordion`
- **THEN** the summary does not move

#### Scenario: Opening does not shift the layout

- **WHEN** the summary's box is measured with the `Accordion` closed and then open
- **THEN** its height and the position of its text are the same in both states

#### Scenario: Keyboard focus draws an inset outline

- **WHEN** a reader tabs to an `Accordion`'s summary
- **THEN** a 2px outline in the accent color, matching the summary's text rather than its shadow, is drawn inside the summary's edge, following its corner radius, without changing its size, and the summary takes the 1px hover nudge while it is closed and does not move while it is open

#### Scenario: Padding is the same on both parts

- **WHEN** the summary and the content of an open `Accordion` are measured
- **THEN** both show 8px of padding above and below their text and 16px on each side

#### Scenario: The component's icon replaces the native marker

- **WHEN** a reader looks at a closed and then an open `Accordion` in Chromium, Firefox and Safari
- **THEN** no native triangle is visible in any of them, the summary's end shows a 24px plus while closed and a 24px minus while open, both in the accent color and centred on the summary's first line of text

#### Scenario: The icon size can be overridden

- **WHEN** a consumer sets `--nf-accordion-icon-size: 1rem` on an `Accordion` through its `style` attribute
- **THEN** that accordion's icon renders at 16px and no other accordion changes

#### Scenario: A long summary wraps beside the icon

- **WHEN** an `Accordion`'s `summary` is long enough to wrap onto several lines in a narrow container
- **THEN** the text wraps within its own part, the icon stays at the end aligned with the first line, and the two never overlap

#### Scenario: Reduced motion removes the animation

- **WHEN** the user has `prefers-reduced-motion: reduce` and hovers, presses or opens an `Accordion`
- **THEN** the resting, hover, active and open appearances are unchanged and still give the same feedback, but each one is reached instantly with no animated transition

### Requirement: Accordion open and close animation

`Accordion` SHALL animate its disclosure in CSS alone, with no script: opening SHALL grow the panel from zero to the content's natural height while the content itself fades and slides into place, and closing SHALL shrink the panel back to zero, over `0.3s` with an `ease-in-out` timing function, with the content clipped while the panel moves so no text spills outside it. The growth and shrink SHALL be driven by the `::details-content` pseudo-element of the component's own `<details>`, and the content's entry SHALL be driven by a starting style on the component's content `<div>`, which has no previous value to transition from because it is not rendered while the panel is closed. Both SHALL be applied only inside an `@supports` test for the CSS size interpolation and pseudo-element they depend on. Where that test fails, the component SHALL leave the browser's native `<details>` behaviour untouched, so the panel appears and disappears instantly, fully rendered and fully readable. When the user has requested reduced motion, the disclosure SHALL also be instant. The animation SHALL NOT require the consumer to load `reset.css` or any other library stylesheet beyond the tokens and palette the component's colors already need, and SHALL NOT require the consumer to declare a height, a maximum height or any other measurement of their content.

#### Scenario: Opening animates to the content's own height

- **WHEN** a reader opens an `Accordion` in a browser that supports the animation
- **THEN** the panel grows smoothly from nothing to exactly the height of its content, its content fading and sliding into place as it goes, over about a third of a second, and no content is visible outside the growing panel while it moves

#### Scenario: Closing animates too

- **WHEN** the reader closes the same `Accordion`
- **THEN** the panel shrinks back to nothing over the same duration instead of vanishing in one frame

#### Scenario: Content of any height is handled

- **WHEN** two `Accordion`s are rendered, one with a single line of text and one with several paragraphs and an image
- **THEN** each animates to its own full height with no measurement, no fixed maximum and no clipped content once open

#### Scenario: Unsupported browser still works

- **WHEN** the same page is opened in a browser that supports neither CSS size interpolation nor the content pseudo-element
- **THEN** the accordion opens and closes instantly, showing its full content, and never renders as an open panel of zero height

#### Scenario: Reduced motion opens instantly

- **WHEN** a user with `prefers-reduced-motion: reduce` opens an `Accordion`
- **THEN** the content appears immediately at full height and full opacity, with no growth and no fade

#### Scenario: The animation does not depend on the reset

- **WHEN** a consumer loads only `tokens.css` and the palette, not `reset.css`, and opens an `Accordion` in a supporting browser
- **THEN** the open and close animation still runs, because the component supplies the size interpolation its own animation needs

#### Scenario: Scoped styles stay inside the component

- **WHEN** a page renders an `Accordion` next to a plain `<details data-ui-color="green"><summary>Plain</summary>Body</details>`
- **THEN** the plain element keeps the browser's default appearance and instant disclosure, receiving none of the component's colors, padding, depth or animation

### Requirement: Color palette

The palette SHALL define, on `:root`, the hues `blue`, `cyan`, `green`, `grey`, `orange`, `pink`, `purple`, `red` and `yellow`, each with a dark scale (`-d-`) and a light scale (`-l-`) of steps `10` to `100` in tens, plus a 25%-opacity sibling for each of those tokens. `grey` SHALL additionally define steps `110` to `200` in tens on both scales, as given in the grey palette requirement; no other hue SHALL define a step above `100`. The eight hues other than `grey` SHALL keep the OKLCH values of the Harmonizer export `harmonized-palette(2).css` unchanged; `grey` SHALL follow the ramp given in the grey palette requirement. Each token SHALL be named `--nf-<hue>-<d|l>-<step>` or `--nf-<hue>-<d|l>-<step>-25`. Tokens SHALL be ordered by hue name alphabetically, then within each file by ascending step, with the opaque tier written before the 25% tier. `-d-` tokens are the dark-mode scale and `-l-` tokens the light-mode scale.

#### Scenario: Palette is complete and prefixed

- **WHEN** the custom properties declared across `colors-dark.css` and `colors-light.css` are listed together
- **THEN** there are 400 of them (9 hues × 2 scales × 10 steps × 2 opacity tiers, plus grey's 2 scales × 10 extra steps × 2 opacity tiers), every name matches `--nf-<hue>-<d|l>-<step>` or that name plus `-25`, and each opaque token of the eight pre-existing hues equals the export's value for the same unprefixed name

#### Scenario: Only grey goes past step 100

- **WHEN** the palette files are searched for a step above `100`
- **THEN** every match is a `--nf-grey-*` token, and `--nf-blue-d-110` and its counterparts for the other seven hues are undefined

#### Scenario: Alphabetical order

- **WHEN** the declarations in `colors-dark.css` are read top to bottom
- **THEN** the hues appear in the order `blue, cyan, green, grey, orange, pink, purple, red, yellow`, and the same order holds in `colors-light.css`

#### Scenario: Grey sits between green and orange

- **WHEN** a consumer scans either palette file for the new hue
- **THEN** the `grey` block falls between the `green` block and the `orange` block, because the palette is alphabetical and nothing special-cases the neutral

### Requirement: Translucent palette tier

For every palette token `--nf-<hue>-<d|l>-<step>`, the palette SHALL also define `--nf-<hue>-<d|l>-<step>-25`, holding the same OKLCH color at 25% alpha. The 25% tokens for a hue SHALL be declared as one block following that hue's opaque block in the same file, and each value SHALL be written out literally — the same `oklch(L C H)` components with ` / 25%` appended — rather than computed from the base token at runtime.

#### Scenario: Every base color has a translucent sibling

- **WHEN** the declarations in either palette file are read
- **THEN** every `--nf-<hue>-<d|l>-<step>` has a matching `--nf-<hue>-<d|l>-<step>-25` in the same file, with the same lightness, chroma and hue and an alpha of 25%

#### Scenario: A translucent token lets the page through

- **WHEN** a consumer sets `background-color: var(--nf-purple-l-40-25)` on an element over a white page
- **THEN** the element renders as a pale purple tint rather than the solid `--nf-purple-l-40` fill

#### Scenario: Translucent tokens carry no new names

- **WHEN** the 25% tokens are inspected
- **THEN** each is named for the base token it derives from with a `-25` suffix, and no semantic or alias name is introduced

### Requirement: Shadow tokens

The library SHALL export a stylesheet `shadows.css` that defines, on `:root`, one custom property per palette color, named `--nf-shadow-<hue>-<d|l>-<step>`, whose value is the complete box-shadow `0px 4px 0px var(--nf-<hue>-<d|l>-<step>)` for the color of the same name — 200 properties, in the same hue order as the palette files — plus a single `--nf-shadow-depth` holding the shared offsets `0px 4px 0px` on their own, for a shadow whose color is resolved elsewhere. The values SHALL be written out literally rather than derived through a CSS function, so no `color-mix()`, relative color or custom-function support is required. `shadows.css` SHALL NOT define any other custom property, SHALL NOT contain element selectors, and SHALL NOT declare `box-shadow` on anything itself.

#### Scenario: A shadow token is a complete box-shadow value

- **WHEN** a consumer imports the palette and `shadows.css` and writes `box-shadow: var(--nf-shadow-purple-l-80)` on their own element
- **THEN** the element draws a solid `0px 4px 0px` shadow in the color `--nf-purple-l-80`

#### Scenario: Shadow tokens cover the whole palette

- **WHEN** the custom properties declared in `shadows.css` are listed
- **THEN** there are 201 of them — one for each opaque `--nf-<hue>-<d|l>-<step>` palette token, including grey's steps `110` to `200`, plus `--nf-shadow-depth` — and no token for the 25%-opacity tier

#### Scenario: Grey has shadow tokens like every other hue

- **WHEN** a consumer writes `box-shadow: var(--nf-shadow-grey-d-90)`
- **THEN** the element draws a `0px 4px 0px` shadow in `--nf-grey-d-90`

#### Scenario: Extended grey steps have shadow tokens

- **WHEN** a consumer writes `box-shadow: var(--nf-shadow-grey-l-200)`
- **THEN** the element draws a `0px 4px 0px` shadow in `--nf-grey-l-200`

#### Scenario: The depth token carries no color

- **WHEN** a consumer writes `box-shadow: var(--nf-shadow-depth) var(--my-color)`
- **THEN** the element draws the same `0px 4px 0px` shadow in their own color, because `--nf-shadow-depth` holds only the offsets
- **AND** a component whose shadow color changes with the color scheme can use it, which a complete shadow value cannot do: `light-dark()` resolves colors, not whole box-shadow values

#### Scenario: Shadows alone apply nothing

- **WHEN** a consumer imports only `astro-nosferatu/styles/shadows.css`
- **THEN** the `--nf-shadow-*` custom properties are defined, no element selectors are applied, and nothing on the page gains a shadow

#### Scenario: Shadow tokens need the palette

- **WHEN** a consumer imports `shadows.css` without the palette and uses a shadow token
- **THEN** the shadow does not render, because the palette token it references is undefined

### Requirement: No semantic color tokens

The library SHALL NOT define semantic color custom properties (such as `--nf-color-primary` or `--nf-color-text`). Library stylesheets and components SHALL reference colors only through the palette tokens defined under `styles/colors/`. Adding a neutral hue SHALL NOT change this: `grey` is a palette hue named for its appearance, not a semantic role, and no `--nf-neutral-*`, `--nf-surface-*` or `--nf-muted-*` alias SHALL be introduced alongside it.

#### Scenario: No --nf-color-* tokens

- **WHEN** the library's stylesheets and component styles are searched for `--nf-color-`
- **THEN** there are no declarations or references

#### Scenario: Every color reference resolves

- **WHEN** every `var(--nf-…)` used for a color in the library's stylesheets and components is checked against the palette files
- **THEN** each referenced token is defined in `colors-dark.css` or `colors-light.css`

#### Scenario: Grey gains no alias

- **WHEN** the library is searched for `--nf-neutral`, `--nf-surface` and `--nf-muted`
- **THEN** nothing is found, and the only way to reach the greyscale is a `--nf-grey-*` palette token

### Requirement: Reset defaults

`reset.css` SHALL apply: border-box sizing on all elements and pseudo-elements; zero default margin; `color-scheme: light dark` on `:root`, so `light-dark()` values and UA-rendered controls follow the user's preferred scheme; `interpolate-size: allow-keywords` on `html` when the user has no reduced-motion preference; a `body` with `min-height: 100dvh`, an inline-size container named `body-container`, line-height `1.5` and antialiased font smoothing; block, max-width-100% media; inherited fonts on form controls; `overflow-wrap: break-word` on paragraphs and headings; `text-wrap: pretty` on paragraphs and blockquotes; `text-wrap: balance` on headings; and an isolated stacking context on `#root`.

#### Scenario: Body fills the dynamic viewport

- **WHEN** a page loads `index.css` and has little content
- **THEN** the `body` computed `min-height` is `100dvh`

#### Scenario: Body is a container

- **WHEN** a consumer writes `@container body-container (min-width: 40rem) { … }`
- **THEN** the rule applies based on the body's inline size

#### Scenario: Reduced motion skips keyword interpolation

- **WHEN** the user has `prefers-reduced-motion: reduce`
- **THEN** `html` does not get `interpolate-size: allow-keywords`

#### Scenario: Dark preference reaches light-dark()

- **WHEN** a consumer imports `reset.css` and the OS is set to dark mode
- **THEN** `light-dark()` values in library components resolve to their dark branch without the consumer declaring `color-scheme`

#### Scenario: Consumer can pin a scheme

- **WHEN** a consumer sets `color-scheme: only light` on `:root` in unlayered CSS
- **THEN** the consumer's value wins and components keep their light appearance under an OS dark preference

### Requirement: Palette files split by scale

The palette SHALL be published as a folder rather than a single file. `colors/colors-dark.css` SHALL define every `-d-` token and no `-l-` token; `colors/colors-light.css` SHALL define every `-l-` token and no `-d-` token; `colors/index.css` SHALL define no tokens of its own and SHALL import exactly those two files, in that order. Each of the three SHALL be independently importable through the package's exports. A consumer who loads `colors/index.css` SHALL end up with the same set of custom properties, with the same values, as a consumer who loads `colors-dark.css` and `colors-light.css` separately.

#### Scenario: Importing one scale defines only that scale

- **WHEN** a consumer imports only `astro-nosferatu/styles/colors/colors-dark.css`
- **THEN** every `--nf-<hue>-d-<step>` and `--nf-<hue>-d-<step>-25` custom property is defined, no `--nf-<hue>-l-*` property is defined, and no element selector is applied

#### Scenario: The light scale is equally standalone

- **WHEN** a consumer imports only `astro-nosferatu/styles/colors/colors-light.css`
- **THEN** every `--nf-<hue>-l-<step>` and `--nf-<hue>-l-<step>-25` custom property is defined, no `--nf-<hue>-d-*` property is defined, and no element selector is applied

#### Scenario: The folder index is equivalent to both halves

- **WHEN** one page imports `astro-nosferatu/styles/colors/index.css` and another imports both scale files directly
- **THEN** the computed value of every palette token is identical on the two pages

#### Scenario: The index contributes no declarations of its own

- **WHEN** `colors/index.css` is read
- **THEN** it contains only the two `@import` statements and declares no custom property and no selector

#### Scenario: Both scales reach the colors layer

- **WHEN** a consumer loads `astro-nosferatu/styles/index.css` and inspects the cascade layers in the browser's developer tools
- **THEN** the tokens from both scale files appear inside `nosferatu.colors`, because the nested imports inherit the layer their entry point was assigned

### Requirement: Opacity tiers grouped, not interleaved

Within each palette file, a hue's tokens SHALL be written as two consecutive blocks: first every opaque step of that hue in ascending order (`10` through `100`, or `10` through `200` for `grey`), then the 25%-opacity steps in the same ascending order. A translucent token SHALL NOT appear between two opaque tokens. The blocks for one hue SHALL stay together, and hues SHALL remain in alphabetical order.

#### Scenario: Opaque block precedes the translucent block

- **WHEN** the declarations for one hue in `colors-dark.css` are read top to bottom
- **THEN** they appear as `<hue>-d-10 … <hue>-d-100`, then `<hue>-d-10-25 … <hue>-d-100-25`, with no translucent token among the opaque ones

#### Scenario: Grey's extended steps stay inside its blocks

- **WHEN** the grey declarations in `colors-dark.css` are read top to bottom
- **THEN** they appear as `grey-d-10 … grey-d-200`, then `grey-d-10-25 … grey-d-200-25`, and the `orange` block starts only after `grey-d-200-25`

#### Scenario: Grouping does not change any value

- **WHEN** a consumer who previously loaded the single `colors.css` compares every palette token's computed value against the same token loaded from the folder
- **THEN** every value for the eight pre-existing hues is unchanged

### Requirement: Grey palette ramp

The palette SHALL include a ninth hue, `grey`, that reads as a near-neutral greyscale. Its two scales SHALL share a hue angle of `277.51` and a chroma that rises with the step through the main range — `0, 0.0022, 0.0044, 0.0077, 0.0099, 0.0122, 0.0144, 0.0177, 0.0199, 0.0221` for steps `10` through `100` — so the lightest greys are exactly neutral and the darkest carry a faint cool cast. The dark scale's lightness SHALL run `0.98, 0.93, 0.88, 0.83, 0.78, 0.70, 0.61, 0.51, 0.40, 0.2882` and the light scale's `0.92, 0.85, 0.78, 0.71, 0.64, 0.57, 0.50, 0.43, 0.36, 0.2882`, so both scales descend monotonically from light to dark like every other hue. `--nf-grey-d-10` SHALL be `oklch(0.98 0 277.51)`, the OKLCH rounding of `#f9f9f9`, and `--nf-grey-d-100` and `--nf-grey-l-100` SHALL both be `oklch(0.2882 0.0221 277.51)`, which is `#282A36` exactly rather than a rounding of it — the two anchors of the greyscale's main range.

Below that anchor, both scales SHALL continue with steps `110` through `200`, identical on the two scales: lightness `0.27, 0.25, 0.23, 0.21, 0.19, 0.17, 0.15, 0.13, 0.11, 0.09` and chroma `0.021, 0.0199, 0.0188, 0.0177, 0.0166, 0.0155, 0.0144, 0.0133, 0.0122, 0.0111`, at the same hue angle `277.51`. Chroma SHALL therefore peak at the `#282A36` anchor and taper on either side of it. The extension SHALL keep descending monotonically, SHALL end at a near-black rather than pure black, and SHALL let the cool cast fade as the color darkens.

Grey SHALL receive the same 25%-opacity tier and the same shadow tokens as every other hue, at every one of its steps, and SHALL NOT receive any component rule, token name or default treatment the other hues do not have.

#### Scenario: Grey is a neutral, not a tinted hue

- **WHEN** a reader compares a swatch of `--nf-grey-l-50` against `--nf-blue-l-50` at the same step
- **THEN** the grey swatch reads as grey, with no identifiable hue, while the blue is plainly blue

#### Scenario: The dark anchor is exact

- **WHEN** `--nf-grey-d-100` and `--nf-grey-l-100` are rendered as swatches and sampled with a color picker
- **THEN** both read `#282A36` with no channel off by even one 8-bit step, because the token is the full-precision OKLCH of that color rather than a two-decimal rounding of it

#### Scenario: The anchors land where specified

- **WHEN** `--nf-grey-d-10` and `--nf-grey-l-100` are rendered as swatches and sampled
- **THEN** the first is the near-white `#f9f9f9` to within one 8-bit channel step, the difference coming from that step's two-decimal lightness, and the second is the dark `#282A36` with no channel off at all

#### Scenario: Both grey scales descend without a flat run

- **WHEN** a reader looks at either grey scale rendered as twenty swatches in step order, `10` through `200`
- **THEN** each swatch is visibly darker than the one before it, with no pair that reads as the same color

#### Scenario: The extension continues from the shared anchor

- **WHEN** a consumer reads `--nf-grey-d-110` and `--nf-grey-l-110`
- **THEN** both are `oklch(0.27 0.021 277.51)`, a step darker than `--nf-grey-d-100` and `--nf-grey-l-100`

#### Scenario: The darkest grey is near-black, not black

- **WHEN** `--nf-grey-d-200` is rendered as a swatch next to `#000`
- **THEN** it is `oklch(0.09 0.0111 277.51)` and still reads as a separate, very dark grey

#### Scenario: The two scales share everything from the anchor down

- **WHEN** the declarations for steps `100` through `200` in `colors-dark.css` and `colors-light.css` are compared token by token
- **THEN** each `--nf-grey-d-<step>` has the identical OKLCH value to the `--nf-grey-l-<step>` of the same step, opaque and 25% tiers alike

#### Scenario: Extended steps behave like any other step

- **WHEN** a consumer uses `--nf-grey-d-150-25` as a background and `var(--nf-shadow-grey-d-180)` as a box-shadow
- **THEN** both resolve, exactly as `--nf-grey-d-50-25` and `--nf-shadow-grey-d-80` do

#### Scenario: Grey behaves like any other hue

- **WHEN** a consumer uses `--nf-grey-l-40-25` as a background and `var(--nf-shadow-grey-l-70)` as a box-shadow
- **THEN** both resolve, exactly as the equivalent tokens do for `purple`

### Requirement: Large container size

`generic.css` SHALL declare `--nf-container-large-size` on `:root` with the value `1088px`, beside `--nf-container-small-size`, as a general-purpose container width for page-level content. Like every value in `generic.css`, it SHALL reach the cascade in `nosferatu.tokens` when loaded through `index.css`, and SHALL be unlayered when `generic.css` is imported directly.

#### Scenario: Both container sizes are defined

- **WHEN** a consumer imports only `astro-nosferatu/styles/generic.css`
- **THEN** `--nf-container-small-size` computes to `856px` and `--nf-container-large-size` computes to `1088px` on `:root`

#### Scenario: The large size is overridable

- **WHEN** a consumer imports `index.css` and sets `--nf-container-large-size: 1200px` on `:root` in unlayered CSS, loaded before or after `index.css`
- **THEN** the consumer's value applies, and every `Container` that has no width of its own caps at `1200px`

### Requirement: Container content API

The library SHALL publish a `Container` component at `astro-nosferatu/components/Container.astro` that renders a single `div` carrying the class `nf-container` and renders its children through its default slot. It SHALL accept every native `div` attribute and forward it to that element, and SHALL merge a consumer `class` with `nf-container` rather than replacing it. It SHALL take no props of its own.

#### Scenario: Children render inside the container

- **WHEN** a consumer renders `<Container><p>Hello</p></Container>`
- **THEN** the output is a `div.nf-container` whose only child is that paragraph

#### Scenario: Native attributes and class pass through

- **WHEN** a consumer renders `<Container id="main-content" class="page" aria-label="Content">`
- **THEN** the `div` carries `id="main-content"`, `aria-label="Content"` and both the `nf-container` and `page` classes

### Requirement: Container appearance

A `Container` SHALL centre itself horizontally within its parent, fill the parent's available inline size, and cap that inline size at `--nf-container-max-inline-size` when it is set on the container or on any ancestor, falling back to `--nf-container-large-size` otherwise. The component SHALL NOT declare `--nf-container-max-inline-size` itself, so a value set on an ancestor reaches it. It SHALL style no other property — no padding, margin-block, color or font.

#### Scenario: Capped and centred on a wide viewport

- **WHEN** a page renders a `Container` as a child of `body` in a `1440px`-wide window, with `index.css` imported
- **THEN** the container's rendered width is `1088px` and the space either side of it is equal

#### Scenario: Fills a narrow viewport

- **WHEN** the same page is viewed in a `600px`-wide window
- **THEN** the container is as wide as its parent, with no horizontal scroll caused by it

#### Scenario: Width set on the instance

- **WHEN** a consumer renders `<Container style="--nf-container-max-inline-size: 640px">`
- **THEN** that container caps at `640px` and other containers on the page are unchanged

#### Scenario: Width set from an ancestor

- **WHEN** a consumer sets `--nf-container-max-inline-size: var(--nf-container-small-size)` in an unlayered rule on an element wrapping a `Container`
- **THEN** that container caps at `856px`

#### Scenario: Nothing else is styled

- **WHEN** a `Container` is inspected in devtools
- **THEN** its only library-authored declarations are its inline margin, inline size and maximum inline size, and a plain `div` next to it is unaffected

### Requirement: ReadingProgress content API

The library SHALL publish a `ReadingProgress` component at `astro-nosferatu/components/ReadingProgress.astro` that renders a single `div` carrying the class `nf-reading-progress` and the attribute `aria-hidden="true"`, with no children and no slot. It SHALL accept every native `div` attribute and forward it to that element, and SHALL merge a consumer `class` with `nf-reading-progress` rather than replacing it.

It SHALL accept an optional `color` prop typed `ColorPalette`, with the same contract as `Button`'s: when passed, it is rendered as `data-ui-color`; when omitted, no `data-ui-color` attribute is rendered; a consumer-supplied `data-ui-color` attribute never reaches the element.

It SHALL accept an optional `target` prop: the `id` of an element on the same page whose scroll progress the bar shows. `target` SHALL match `^[A-Za-z][A-Za-z0-9_-]*$`; any other value SHALL make the consumer's build fail with an error naming the component, the rejected value and the accepted pattern. When `target` is passed it SHALL be rendered as `data-ui-target`; when omitted, no `data-ui-target` attribute is rendered; a consumer-supplied `data-ui-target` attribute never reaches the element.

#### Scenario: Default markup

- **WHEN** a consumer renders `<ReadingProgress />`
- **THEN** the output is one `div` with `class` containing `nf-reading-progress` and `aria-hidden="true"`, no `data-ui-color`, no `data-ui-target` and no children

#### Scenario: Color and target are exposed as attributes

- **WHEN** a consumer renders `<ReadingProgress color="blue" target="article-body" />`
- **THEN** the `div` carries `data-ui-color="blue"` and `data-ui-target="article-body"`, each exactly once

#### Scenario: Native attributes and class pass through

- **WHEN** a consumer renders `<ReadingProgress id="progress" class="my-bar" data-testid="bar" />`
- **THEN** the `div` carries `id="progress"`, `data-testid="bar"` and both the `nf-reading-progress` and `my-bar` classes

#### Scenario: Controlled attributes cannot be overridden from outside

- **WHEN** a consumer renders `<ReadingProgress data-ui-color="teal" data-ui-target="x" />`
- **THEN** the `div` carries neither `data-ui-color` nor `data-ui-target`

#### Scenario: An unsafe target fails the build

- **WHEN** a consumer renders `<ReadingProgress target="a b" />` (or any value outside the pattern, such as `x}</style>` or `1st`) and runs `astro build`
- **THEN** the build fails with an error that names `ReadingProgress`, the rejected value and the accepted pattern, and no page is emitted with that value in it

#### Scenario: Invalid color is a type error

- **WHEN** a consumer writes `<ReadingProgress color="teal" />` in an `.astro` file and runs `astro check`
- **THEN** the check fails, reporting that `"teal"` is not assignable to the `color` prop

### Requirement: ReadingProgress color resolution

`ReadingProgress`'s fill color SHALL be resolved through one component-scoped custom property, `--nf-reading-progress-color`. Each `data-ui-color` value SHALL set it with `light-dark(var(--nf-<hue>-l-40), var(--nf-<hue>-d-50))`, the same step pairing as `Button`'s background. Where the property is not defined for the element — no `data-ui-color` and no value inherited from an ancestor — the fill SHALL fall back to `light-dark(var(--nf-grey-l-40), var(--nf-grey-d-50))`, so an uncolored bar and `color="grey"` render identically. No semantic color token SHALL be introduced.

#### Scenario: Default fill

- **WHEN** a `ReadingProgress` with no `color` is inspected in a light and then a dark color scheme
- **THEN** its fill color equals `--nf-grey-l-40` in light and `--nf-grey-d-50` in dark, the same as `color="grey"`

#### Scenario: Explicit color

- **WHEN** a `ReadingProgress` with `color="purple"` is inspected in a light and then a dark color scheme
- **THEN** its fill color equals `--nf-purple-l-40` in light and `--nf-purple-d-50` in dark

#### Scenario: Re-themed through the property

- **WHEN** a consumer sets `--nf-reading-progress-color: var(--nf-red-l-60)` in an unlayered rule on an ancestor of an uncolored `ReadingProgress`
- **THEN** the fill uses that value

### Requirement: ReadingProgress appearance and progress

A `ReadingProgress` SHALL be fixed to the top edge of the viewport, offset downwards by `--nf-reading-progress-inset-block-start` when it is set on the bar or on any ancestor (`0px` otherwise, and the component SHALL NOT declare it itself, so an ancestor's value reaches it), spanning its full inline size, with a block size of `6px` held in `--nf-reading-progress-block-size`, and SHALL stack above the page's ordinary content. Its track SHALL be transparent: only the filled portion is drawn. The fill SHALL start at the inline-start edge and cover a share of the bar's inline size equal to the current progress, from 0% to 100%, following the scroll position continuously in both directions, with no JavaScript.

Without `target`, progress SHALL be the root scroller's block-axis scroll position: 0% at the top of the page and 100% at the bottom. With `target`, progress SHALL track the targeted element: 0% while its top edge is at or below the top of the viewport, 100% once its bottom edge is at or above the bottom of the viewport, linear in between; for a target shorter than the viewport, 0% until it is fully in view and 100% once its top edge reaches the top of the viewport. In this paragraph the viewport's edges are inset by the root scroller's `scroll-padding`, so on a page with `scroll-padding-top` set for a sticky header, "the top of the viewport" is the line just below that header. Before the range the fill SHALL be empty and after it full.

Progress SHALL be produced by CSS scroll-driven animations only. In a browser that does not support `animation-timeline`, or when there is nothing to track (the page does not scroll, or no element has the `target` id), the bar SHALL show no fill and SHALL NOT obstruct the page.

#### Scenario: Placement and size

- **WHEN** a page renders a `ReadingProgress` and is scrolled anywhere
- **THEN** the bar stays at the top of the viewport, is as wide as the viewport and `6px` tall, and draws above the page content

#### Scenario: Whole-page progress

- **WHEN** a page taller than the viewport renders `<ReadingProgress />` and the reader scrolls from the top to halfway and then to the bottom, in a browser that supports `animation-timeline`
- **THEN** the fill is empty at the top, covers half the viewport width at halfway, and the full width at the bottom, and shrinks again when the reader scrolls back up

#### Scenario: Target progress

- **WHEN** a page renders `<ReadingProgress target="article-body" />` and an element `id="article-body"` taller than the viewport, and the reader scrolls it through, in a supporting browser
- **THEN** the fill is empty until the element's top reaches the top of the viewport, grows while the element is read, is full when its bottom reaches the bottom of the viewport, and stays full while scrolling further down

#### Scenario: Sticky-header offset is respected

- **WHEN** the page sets `scroll-padding-top: 88px` on `:root` and renders a targeted `ReadingProgress`
- **THEN** the fill starts growing when the element's top reaches `88px` below the top of the viewport, not `0px`

#### Scenario: Missing target

- **WHEN** a page renders `<ReadingProgress target="nowhere" />` and no element has `id="nowhere"`
- **THEN** the bar shows no fill at any scroll position and the build still succeeds

#### Scenario: Unsupported browser

- **WHEN** a page with a `ReadingProgress` is opened in a browser without `animation-timeline` support and scrolled
- **THEN** no fill is drawn at any scroll position, and the page is otherwise unaffected

#### Scenario: Offset below a fixed navbar

- **WHEN** a consumer sets `--nf-reading-progress-inset-block-start: 64px` in an unlayered rule on `:root` or on an ancestor of the bar
- **THEN** the bar's top edge is `64px` below the top of the viewport, and with the property unset it is at `0px`

#### Scenario: Re-sized through the property

- **WHEN** a consumer sets `--nf-reading-progress-block-size: 4px` on the component through a class
- **THEN** the bar is `4px` tall

#### Scenario: Hidden from assistive technology

- **WHEN** the page is read with a screen reader
- **THEN** the bar is not announced

### Requirement: TableOfContent content API

The library SHALL publish a `TableOfContent` component at `astro-nosferatu/components/TableOfContent.astro`. It SHALL accept a required `headings` prop typed as Astro's `MarkdownHeading[]` (`{ depth, slug, text }`) and SHALL render a `nav` carrying the class `nf-table-of-content`, which contains a title element (`nf-table-of-content-title`) followed by an ordered list (`nf-table-of-content-list`) of anchor links. Each link's `href` SHALL be `#` followed by the heading's `slug`, and its text SHALL be the heading's `text`.

Headings of depth 2 SHALL render as main links: each is an item `nf-table-of-content-item` holding a link `nf-table-of-content-link`. Headings of depth 3 SHALL render as sub-links of the closest preceding depth-2 heading: they go in an ordered list `nf-table-of-content-sublist` inside that main item, where each is an item `nf-table-of-content-subitem` holding a link `nf-table-of-content-sublink`. A depth-3 heading that has no preceding depth-2 heading SHALL render as a main link. Headings of any other depth SHALL be ignored. Source order SHALL be preserved. When no heading of depth 2 or 3 is given, the component SHALL render nothing.

It SHALL accept an optional `title` prop, defaulting to `"Table of contents"`. The title element SHALL show that text, and the `nav` SHALL carry it as its `aria-label`.

It SHALL accept every native `nav` attribute and forward it to the `nav`, and SHALL merge a consumer `class` with `nf-table-of-content` rather than replacing it.

It SHALL accept an optional `color` prop typed `ColorPalette`, with the same contract as `Button`'s: when passed, it is rendered as `data-ui-color` on the `nav`; when omitted, no `data-ui-color` attribute is rendered; a consumer-supplied `data-ui-color` attribute never reaches the element.

#### Scenario: Two-level markup from headings

- **WHEN** a consumer renders `<TableOfContent headings={[{depth:2,slug:"a",text:"A"},{depth:2,slug:"b",text:"B"},{depth:3,slug:"b1",text:"B1"},{depth:3,slug:"b2",text:"B2"}]} />`
- **THEN** the output is a `nav.nf-table-of-content` with `aria-label="Table of contents"`, a title reading "Table of contents", and a list with two main links (`#a`, `#b`), where the `#b` item holds a sublist with the links `#b1` and `#b2`, in that order

#### Scenario: Other depths are ignored

- **WHEN** the `headings` passed include depth 1, 4, 5 and 6 entries alongside depth 2 and 3 entries
- **THEN** only the depth 2 and 3 entries appear as links

#### Scenario: Orphan sub-heading

- **WHEN** the first heading passed has depth 3 and is followed by a depth-2 heading
- **THEN** the depth-3 heading renders as a main link before the depth-2 one

#### Scenario: Nothing to list

- **WHEN** a consumer renders `<TableOfContent headings={[]} />`, or passes only depth 1 and 4 headings
- **THEN** nothing is rendered: no `nav`, no title

#### Scenario: Custom title

- **WHEN** a consumer renders `<TableOfContent title="On this page" headings={…} />`
- **THEN** the title element shows "On this page" and the `nav` carries `aria-label="On this page"`

#### Scenario: Native attributes, class and controlled color

- **WHEN** a consumer renders `<TableOfContent id="toc" class="my-toc" data-ui-color="teal" headings={…} />`
- **THEN** the `nav` carries `id="toc"` and both the `nf-table-of-content` and `my-toc` classes, and no `data-ui-color`

#### Scenario: Invalid color is a type error

- **WHEN** a consumer writes `<TableOfContent color="teal" headings={[]} />` in an `.astro` file and runs `astro check`
- **THEN** the check fails, reporting that `"teal"` is not assignable to the `color` prop

### Requirement: TableOfContent active color resolution

The active link's color SHALL be resolved through one component-scoped custom property, `--nf-table-of-content-active-color`. Each `data-ui-color` value SHALL set it with `light-dark(var(--nf-<hue>-l-40), var(--nf-<hue>-d-50))`, the same step pairing as `Button`'s background. Where the property is not defined for the element (no `data-ui-color` and no value inherited from an ancestor), the active color SHALL fall back to `light-dark(var(--nf-purple-l-40), var(--nf-purple-d-50))`, so an uncolored component and `color="purple"` render identically. Unlike the library's other colored components, the default hue is purple. No semantic color token SHALL be introduced.

#### Scenario: Default active color is purple

- **WHEN** an active link in a `TableOfContent` with no `color` is inspected in a light and then a dark color scheme
- **THEN** its color equals `--nf-purple-l-40` in light and `--nf-purple-d-50` in dark, the same as with `color="purple"`

#### Scenario: Explicit color

- **WHEN** an active link in a `TableOfContent` with `color="green"` is inspected in a light and then a dark color scheme
- **THEN** its color equals `--nf-green-l-40` in light and `--nf-green-d-50` in dark

#### Scenario: Re-themed through the property

- **WHEN** a consumer sets `--nf-table-of-content-active-color: var(--nf-red-l-60)` in an unlayered rule on an ancestor of an uncolored `TableOfContent`
- **THEN** the active link uses that value

### Requirement: TableOfContent appearance and active state

The title SHALL always display in uppercase, whatever the case of the `title` prop, and SHALL be followed by `--nf-spacing-base` (16px) before the list. Lists SHALL show no markers and add no padding of their own. Between consecutive main items there SHALL be `--nf-spacing-base-low-1` (12px), measured from the end of the first item, so the same 12px separates a main link from the next one and the last sub-link of an item from the next main link. Between a main link and its first sub-link there SHALL be `--nf-spacing-base-low-3` (4px), and between consecutive sub-items `--nf-spacing-base-low-3` (4px). The last item of each list SHALL add no trailing space. The sublist SHALL be indented from the main links by `--nf-spacing-base-low-2` (8px). Main links SHALL be set in a larger type size than sub-links and the title. Inactive links and the title SHALL take the surrounding text color, and links SHALL never show an underline. A hovered link SHALL take the active color, the same value an active link resolves to. Link color changes, on hover and on becoming active, SHALL transition over 0.25s with `ease-in-out`, held in `--nf-table-of-content-transition-duration`, and SHALL change instantly when the user prefers reduced motion. Every link SHALL show a visible outline on `:focus-visible`.

A link SHALL be shown in the active color when either:

- it carries `aria-current="location"`, whoever set it; or
- in a browser that supports `scroll-target-group`, it is the link whose target section is currently in view (the browser's `:target-current`).

The component SHALL ship no JavaScript. It SHALL NOT set `aria-current` itself, and in a browser without `scroll-target-group` support no link SHALL be active unless the page sets `aria-current="location"`.

#### Scenario: Title is uppercase

- **WHEN** a consumer renders `<TableOfContent title="On this page" headings={…} />`
- **THEN** the title reads "ON THIS PAGE" on screen while the DOM text and `aria-label` stay "On this page"

#### Scenario: Spacing

- **WHEN** a rendered `TableOfContent` with main links and sub-links is inspected in devtools
- **THEN** the title has a 16px block-end margin, main items are 12px apart, the last sub-link of an item is 12px above the next main link, the first sub-link sits 4px below its main link, sub-items are 4px apart, the last item in each list has no trailing margin, and the sublist is indented 8px

#### Scenario: Hover takes the active color

- **WHEN** the pointer hovers an inactive link in a `TableOfContent` with `color="green"`, and the link is inspected in devtools
- **THEN** its color eases over 0.25s to the green active color, and no underline appears; with reduced motion preferred, the color changes with no transition

#### Scenario: Page sets the active link

- **WHEN** a page script sets `aria-current="location"` on one link of a `TableOfContent`
- **THEN** that link, and only that link, is shown in the active color, in any browser

#### Scenario: Native scroll-spy

- **WHEN** a page renders a `TableOfContent` whose slugs match heading `id`s on the page, in a browser that supports `scroll-target-group` and with no page script, and the reader scrolls through the sections
- **THEN** the link for the section currently in view is shown in the active color, and the highlight moves as the reader scrolls

#### Scenario: Unsupported browser without a page script

- **WHEN** the same page is viewed in a browser without `scroll-target-group` support, or in Chrome with the `@supports` block disabled in devtools, and no link carries `aria-current`
- **THEN** no link is shown in the active color, and every link still navigates to its section

### Requirement: Navbar content API

The library SHALL publish a `Navbar` component at `astro-nosferatu/components/Navbar.astro` that renders a `header` carrying the class `nf-navbar`. It SHALL accept every native `header` attribute and forward it to that element, and SHALL merge a consumer `class` with `nf-navbar` rather than replacing it.

`Navbar` SHALL expose four named slots and no default slot: `nav-logo`, `nav-items-desktop`, `nav-social` and `nav-items-mobile`. It SHALL render the content of each slot inside its own markup, in the order logo, desktop items, social, and SHALL render `nav-items-desktop` inside a `nav` element whose accessible name is the `label` prop (default `"Main"`).

`Navbar` SHALL accept an optional `color` prop typed `ColorPalette`, which colors only the current item (see "Navbar color resolution"). When passed, it SHALL be rendered as `data-ui-color`; when omitted, no `data-ui-color` attribute SHALL be rendered; a consumer-supplied `data-ui-color` attribute SHALL never reach the element.

When the `nav-items-mobile` slot is filled, `Navbar` SHALL also render a burger `button` and a menu: a `nav` element, labelled by the `label` prop, that holds that slot's content as a native popover. The burger SHALL toggle the menu through `popovertarget`, without JavaScript: activating it opens the menu, and activating it again closes it. The burger's accessible name SHALL be the `menuLabel` prop (default `"Menu"`), and it SHALL expose whether the menu is expanded. While the menu is open, the burger SHALL show a close (×) icon in place of the burger icon. Both icons SHALL be `22px` square, with a stroke width of `2`. The menu SHALL also close on Esc and on a click outside it. It SHALL NOT be modal: the page behind it stays interactive. Each `Navbar` on a page SHALL give its menu a distinct `id`. When the `nav-items-mobile` slot is empty, neither the burger nor the menu SHALL be rendered.

#### Scenario: Slots render in order

- **WHEN** a consumer renders a `Navbar` containing a `NavLogo` with `slot="nav-logo"`, a `NavItemsDesktop` with `slot="nav-items-desktop"` and a `NavSocial` with `slot="nav-social"`
- **THEN** the output is one `header.nf-navbar` that contains, in document order, the logo, a `nav` labelled `Main` holding the desktop items, and the social links

#### Scenario: No mobile slot, no burger

- **WHEN** a consumer renders a `Navbar` without any `nav-items-mobile` content
- **THEN** the output contains no burger button and no menu

#### Scenario: Burger toggles the menu without JavaScript

- **WHEN** a page with JavaScript disabled renders a `Navbar` with a `NavItemsMobile` in `slot="nav-items-mobile"`, and the reader activates the burger, then activates it again
- **THEN** the first activation opens the menu holding the mobile items, the burger shows a × icon and is exposed as expanded; the second closes the menu, and the burger shows the burger icon again, exposed as collapsed

#### Scenario: Menu closes on Esc and outside clicks

- **WHEN** the menu is open and the reader presses Esc, or clicks outside the menu (on the bar, for example)
- **THEN** the menu closes in each case, and after Esc focus is on the burger

#### Scenario: Labels are configurable

- **WHEN** a consumer renders `<Navbar label="Principal" menuLabel="Abrir menu">` with mobile items
- **THEN** the desktop `nav` and the mobile menu are named `Principal`, and the burger is named `Abrir menu`

#### Scenario: Two navbars on one page

- **WHEN** a page renders two `Navbar`s, each with mobile items, and the reader activates the second burger
- **THEN** the second navbar's menu opens, and the first one stays closed

#### Scenario: Color is exposed as an attribute

- **WHEN** a consumer renders `<Navbar color="blue">`, and separately `<Navbar data-ui-color="teal">`
- **THEN** the first `header` carries `data-ui-color="blue"` exactly once, and the second carries no `data-ui-color`

#### Scenario: Invalid color is a type error

- **WHEN** a consumer writes `<Navbar color="teal">` in an `.astro` file and runs `astro check`
- **THEN** the check fails

#### Scenario: Native attributes and class pass through

- **WHEN** a consumer renders `<Navbar id="top" class="site-nav">`
- **THEN** the `header` carries `id="top"` and both the `nf-navbar` and `site-nav` classes

### Requirement: Navbar layout

`Navbar`'s `header` SHALL be `80px` tall, overridable through `--nf-navbar-block-size`, with `16px` inline padding and no block padding. It SHALL lay its content out in a centred container of `max-inline-size` `1036px`, overridable through `--nf-navbar-max-inline-size`. The container's items SHALL be vertically centred. The layout SHALL respond to the navbar's own inline size, through a container query on the navbar, and never to the viewport's or to any other container's:

- At `856px` and wider, the desktop items SHALL be shown, `64px` after the logo, and the social links SHALL sit at the container's inline end. The burger SHALL NOT be shown.
- Below `856px`, the desktop items SHALL NOT be shown (and SHALL NOT be reachable by keyboard or assistive technology). The logo SHALL sit at the inline start, and the social links and the burger at the inline end, with at least `24px` between any two of them.

The `header` SHALL be sticky at the top of the viewport (`inset-block-start: 0`). It SHALL keep its own space in the page flow, so content that follows starts below it, and SHALL stay pinned to the top while its containing block scrolls. It SHALL stack above the page content, at a z-index overridable through `--nf-navbar-z-index` (default `100`).

The `header` SHALL have a solid background in the navbar's surface color, and its text SHALL be the navbar's text color (see "Navbar color resolution").

#### Scenario: Desktop arrangement

- **WHEN** a `Navbar` with a logo, three desktop items and three social links is rendered in a container `1200px` wide
- **THEN** the bar is `80px` tall, the content is centred at `1036px` wide with `16px` inline padding and vertically centred, the first desktop item starts `64px` after the logo, the social links end flush with the content's inline end, and no burger is visible

#### Scenario: Mobile arrangement

- **WHEN** the same `Navbar`, also given mobile items, is rendered `400px` wide
- **THEN** the desktop items are not displayed and tabbing skips them, the logo sits at the start, the social links and the burger sit at the end, and the gap between the logo and the social links is at least `24px`

#### Scenario: The breakpoint follows the navbar, not the viewport

- **WHEN** a `Navbar` is placed inside an element `600px` wide on a `1440px` viewport
- **THEN** it renders the mobile arrangement

#### Scenario: The breakpoint ignores an outer container

- **WHEN** a `Navbar` `600px` wide is placed inside a consumer element that is itself an inline-size container `1200px` wide
- **THEN** it still renders the mobile arrangement, because the query measures the navbar, not the outer container

#### Scenario: Takes its space, then sticks

- **WHEN** a page renders a `Navbar` as a direct child of `body`, followed by a long article, and the reader loads it and then scrolls down
- **THEN** on load the article's first line sits immediately below the navbar, not under it, and after scrolling the navbar stays at the top of the viewport, drawn over the article

#### Scenario: Solid surface

- **WHEN** the reader scrolls a colorful image under the navbar and inspects the `header`
- **THEN** the image is hidden behind the bar, and the computed `background-color` is the navbar's surface color

#### Scenario: Height is overridable

- **WHEN** a consumer sets `--nf-navbar-block-size: 64px` on a `Navbar` through a class
- **THEN** the bar is `64px` tall and the mobile menu opens `68px` from the top

#### Scenario: Container width is overridable

- **WHEN** a consumer sets `--nf-navbar-max-inline-size: 1200px` on a `Navbar` in an unlayered rule
- **THEN** its content container is `1200px` wide at most

### Requirement: Navbar mobile menu appearance

The mobile menu panel SHALL be offset from the top of the viewport by the navbar's height (`80px` by default, `--nf-navbar-block-size`) plus `4px`, so the bar and its burger stay visible above it with a `4px` gap, and by `8px` from its inline start, inline end and bottom edges. It SHALL have `8px` corner radius. Its surface and text SHALL be the navbar's surface and text colors (see "Navbar color resolution"). While it is open, the page below the bar SHALL be dimmed, and the bar SHALL NOT be. When it opens, the panel SHALL slide in from the inline end towards the inline start, and SHALL slide back out when it closes. Under `prefers-reduced-motion: reduce`, it SHALL open and close with no movement.

#### Scenario: Panel geometry

- **WHEN** the mobile menu is open on a `390px`-wide viewport with the navbar at the top
- **THEN** the panel is `374px` wide, its top edge is `84px` from the top of the viewport, `4px` below the bar, it ends `8px` above the bottom, and its corners are rounded at `8px`

#### Scenario: Slides in from the right

- **WHEN** the reader opens the menu in a left-to-right page with no reduced-motion preference
- **THEN** the panel moves in from beyond the right edge to its resting position, and moves back out to the right when closed

#### Scenario: Reduced motion

- **WHEN** the reader has `prefers-reduced-motion: reduce` and opens the menu
- **THEN** the panel appears in place with no slide

### Requirement: Navbar color resolution

`Navbar`'s colors SHALL be resolved through four component-scoped custom properties, read by the bar, the menu and the slotted lists, which inherit them from the `header`:

- `--nf-navbar-surface-color`, the background of the bar and of the menu panel, falling back to `light-dark(var(--nf-grey-l-10), var(--nf-grey-d-100))`.
- `--nf-navbar-text-color`, the text of the bar and of the menu panel, falling back to `light-dark(var(--nf-grey-l-100), var(--nf-grey-d-10))`.
- `--nf-navbar-border-color`, the line under each mobile item, falling back to `light-dark(var(--nf-grey-l-30), var(--nf-grey-d-120))`.
- `--nf-navbar-active-color`, the current item's text and icon, falling back to `light-dark(var(--nf-purple-l-70), var(--nf-purple-d-30))`. Each `data-ui-color` SHALL set it to `light-dark(var(--nf-<hue>-l-70), var(--nf-<hue>-d-30))`.

The `color` prop SHALL set only the active color: the surface, text and border SHALL stay on their grey values whatever `color` is, and change only when a consumer sets their properties. A `Navbar` with no `color` SHALL render identically to `color="purple"`, because a grey current item would not stand out. These fallbacks SHALL also apply where `NavItemsDesktop` and `NavItemsMobile` read these properties outside a `Navbar`. No semantic color token SHALL be introduced.

#### Scenario: Default colors

- **WHEN** an uncolored `Navbar` with a current item is inspected in light and then dark schemes
- **THEN** the bar's and the open menu panel's surface is `--nf-grey-l-10` / `--nf-grey-d-100`, the text `--nf-grey-l-100` / `--nf-grey-d-10`, the mobile borders `--nf-grey-l-30` / `--nf-grey-d-120`, and the current item's text `--nf-purple-l-70` / `--nf-purple-d-30`

#### Scenario: Color changes only the current item

- **WHEN** a `Navbar` with `color="blue"` is inspected in light and then dark schemes
- **THEN** the current item's text is `--nf-blue-l-70` / `--nf-blue-d-30`, in both the bar and the open menu, and the surface, text and borders are the same grey values as an uncolored `Navbar`

#### Scenario: Re-themed through the properties

- **WHEN** a consumer sets `--nf-navbar-surface-color: var(--nf-blue-l-20)` and `--nf-navbar-active-color: var(--nf-red-l-60)` through a class on a `Navbar` with no `color`
- **THEN** the bar and the menu panel use the blue surface, and the current item uses the red

#### Scenario: Lists outside a Navbar keep the defaults

- **WHEN** a `NavItemsMobile` with a current item is rendered on its own, outside any `Navbar`
- **THEN** its borders are grey and its current item is purple, as in an uncolored `Navbar`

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

#### Scenario: Non-path links never match by URL

- **WHEN** the page path is `/articles` and items link to `https://example.com/articles`, `articles`, or `#top`
- **THEN** none of them is current

#### Scenario: Desktop spacing

- **WHEN** a rendered desktop item link is inspected
- **THEN** its padding is `14px 16px`, its font size is `1rem`, and there is no gap between adjacent items

#### Scenario: Mobile spacing and border

- **WHEN** a rendered mobile item is inspected in light and then dark schemes
- **THEN** its link fills the list's width with `16px` padding and `1rem` text, and its bottom border is `1px` solid, in `--nf-grey-l-30` in light and `--nf-grey-d-120` in dark

#### Scenario: Current item is marked

- **WHEN** the page path is `/about` and a consumer passes `[{ text: "Home", href: "/" }, { text: "Blog", href: "/blog", current: true }]` to either list
- **THEN** only the `Blog` link carries `aria-current="page"`, and it is drawn in the active color

#### Scenario: Different lists for desktop and mobile

- **WHEN** a consumer passes `[Home, Blog]` to `NavItemsDesktop` and `[Blog, Home, About]` to `NavItemsMobile` in the same `Navbar`
- **THEN** the desktop row shows `Home, Blog`, and the opened menu shows `Blog, Home, About`

#### Scenario: Missing items is a type error

- **WHEN** a consumer writes `<NavItemsMobile />` in an `.astro` file and runs `astro check`
- **THEN** the check fails

### Requirement: NavSocial content API and appearance

The library SHALL publish `NavSocial` at `astro-nosferatu/components/NavSocial.astro`. It SHALL take a required `items` prop, an array of `{ icon, href, label }`, all three required, and render a `ul.nf-nav-social` with one `li` per item. Each `li` SHALL hold an `a` to `href` whose `aria-label` is `label` and whose only content is the `icon`, which is hidden from assistive technology. It SHALL accept every native `ul` attribute, forward it, and merge a consumer `class`. Items SHALL sit in a row `16px` apart. Each icon SHALL be `22px` by `22px`, with a stroke width of `2`, inside `6px` of padding, inherit the surrounding text color, and the link SHALL show a visible `:focus-visible` outline.

#### Scenario: Social links have accessible names

- **WHEN** a consumer renders `<NavSocial items={[{ icon: GithubIcon, href: "https://github.com/x", label: "GitHub" }]} />`
- **THEN** the output is a `ul.nf-nav-social` holding one link to that URL, announced as `GitHub`, showing only the icon

#### Scenario: Missing label is a type error

- **WHEN** a consumer writes an item without `label` in an `.astro` file and runs `astro check`
- **THEN** the check fails

#### Scenario: Icon geometry

- **WHEN** a rendered social link is inspected
- **THEN** its icon is `22px` square and the link is `34px` square, made of the icon plus `6px` padding on every side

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
