# Spec Delta

## ADDED Requirements

### Requirement: TextHighlight page

The documentation site SHALL document `TextHighlight` on its own page, showing its import line and rendering it live for every value of its `color` prop, plus an instance with no `color`. The page SHALL list `color` as an optional palette hue defaulting to grey (unset), name the default slot as the phrase, state that the component exposes no custom properties and is re-themed only through `color` or a consumer `class`, and offer the site's dark/light switch.

#### Scenario: Every color is shown

- **WHEN** a reader opens the TextHighlight page
- **THEN** they see a live highlighted phrase for `blue`, `cyan`, `green`, `grey`, `orange`, `pink`, `purple`, `red` and `yellow`, and one with no `color` at all

#### Scenario: The import line is shown

- **WHEN** a reader opens the TextHighlight page
- **THEN** they see the import line `import TextHighlight from 'astro-nosferatu/components/TextHighlight.astro'` and a usage example in which the phrase is the element's content

#### Scenario: Props are documented

- **WHEN** a reader looks at the page's props table
- **THEN** `color` is listed as optional, typed as the palette hues, defaulting to grey, and the line after the table names `<strong>` as the element whose attributes pass through and says that the default slot holds the phrase

#### Scenario: The absence of custom properties is stated

- **WHEN** a reader looks for how to theme the component
- **THEN** the page states in a sentence that it declares no `--nf-*` custom properties and is re-themed through `color`, a consumer class or the palette tokens, rather than presenting a table of variables it does not have

#### Scenario: Both schemes are demonstrable

- **WHEN** a reader activates the page's dark/light switch
- **THEN** the highlighted phrases change with the page between their light and dark palette values

### Requirement: Figure page

The documentation site SHALL document `Figure` on its own page, showing its import line and rendering it live with a caption and without one, at both `size` values. The page SHALL list `caption` and `size` as optional, name `<figure>` as the root whose attributes pass through, name the default slot as the image, state that every image attribute is written on the `<img>` in the slot, list each `--nf-figure-*` property with a runnable override, and offer the site's dark/light switch.

#### Scenario: Both sizes are shown

- **WHEN** a reader opens the Figure page
- **THEN** they see a live full-width figure and a live `size="medium"` figure, with the code that produces each, and the medium one renders visibly narrower than its container

#### Scenario: Caption and no caption are demonstrated

- **WHEN** a reader looks at the page's demos
- **THEN** one figure renders a caption and one renders none, each with the code that produces it

#### Scenario: The demos use placeholder images

- **WHEN** a reader inspects the images on the Figure page
- **THEN** they are loaded from `https://placehold.co/`, so the page needs no committed asset

#### Scenario: Props are documented

- **WHEN** a reader looks at the page's props table
- **THEN** `caption` is listed as an optional `string` and `size` as optional with the values `full` (the default) and `medium`, and the line after the table names `<figure>` as the element whose attributes pass through and says that the default slot holds the `<img>` and that its attributes belong on that tag

#### Scenario: The decorative image pattern is shown

- **WHEN** a reader looks at the page's slot documentation
- **THEN** a demo image carries `alt=""` and the page states that an empty `alt` marks a decorative image, because `alt` belongs to the `<img>` the author writes and the component neither adds nor checks one

#### Scenario: The properties are listed with a runnable override

- **WHEN** a reader looks for how to re-tune the component
- **THEN** the page lists `--nf-figure-medium-max-inline-size`, `--nf-figure-caption-font-size` and `--nf-figure-caption-color` with their defaults, and shows a live figure styled by the exact code beside it

#### Scenario: Both schemes are demonstrable

- **WHEN** a reader activates the page's dark/light switch
- **THEN** the caption adapts to the other color scheme, its color changing with it
