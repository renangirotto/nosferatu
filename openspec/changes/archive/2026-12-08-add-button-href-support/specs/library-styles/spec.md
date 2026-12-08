# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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
